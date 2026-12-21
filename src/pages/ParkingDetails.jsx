import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import Header from "../component/Header";
import Footer from "../component/Footer";
import StarRating from "../component/StarRating";
import {
  getParkingById,
  getSlotAvailability,
  createBooking,
  createCheckoutSession,
  cancelBooking,
  createReview,
  updateReview,
  deleteReview
} from "../services/allAPI";

const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/api\/?$/, "");

const getTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const ParkingDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const storedUser = JSON.parse(localStorage.getItem("spotSyncUser") || "null");
  const isLoggedIn = Boolean(localStorage.getItem("spotSyncToken") && storedUser);

  const [vehicleType, setVehicleType] = useState("Car");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [parking, setParking] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Feedback form state (Add / Edit)
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [availableSlotsList, setAvailableSlotsList] = useState([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [vehicleName, setVehicleName] = useState("");
  const [bookingDate, setBookingDate] = useState(getTodayStr());
  const [entryTime, setEntryTime] = useState("10:00");
  const [exitTime, setExitTime] = useState("12:00");
  const [message, setMessage] = useState("");
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  useEffect(() => {
    setLoading(true);
    setLoadError("");
    getParkingById(id)
      .then((response) => {
        setParking(response.data.parking);
        setReviews(response.data.reviews || []);
        // Pick the first vehicle type available at this parking if Car isn't listed
        const types = response.data.parking?.vehicleTypes || [];
        if (types.length > 0 && !types.includes("Car")) {
          setVehicleType(types[0]);
        }
      })
      .catch((err) => {
        setParking(null);
        setLoadError(err.response?.data?.message || "Unable to load parking details");
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Refresh slot availability whenever vehicleType, date, or time changes
  useEffect(() => {
    if (!id) return;
    setSelectedSlot("");
    setSlotsError("");

    if (bookingDate && entryTime && exitTime && exitTime <= entryTime) {
      setAvailableSlotsList([]);
      setSlotsError("End time must be after start time.");
      return;
    }

    setSlotsLoading(true);
    getSlotAvailability(id, {
      vehicleType,
      date: bookingDate,
      startTime: entryTime,
      endTime: exitTime
    })
      .then((response) => setAvailableSlotsList(response.data.slots || []))
      .catch((err) => {
        setAvailableSlotsList([]);
        setSlotsError(err.response?.data?.message || "Unable to check slot availability");
      })
      .finally(() => setSlotsLoading(false));
  }, [id, vehicleType, bookingDate, entryTime, exitTime]);

  const handleBooking = async () => {
    setMessage("");
    setShowLoginPrompt(false);

    if (!isLoggedIn) {
      setShowLoginPrompt(true);
      setMessage("Please login to book a parking slot.");
      return;
    }
    if (!bookingDate || !entryTime || !exitTime) {
      setMessage("Please select booking date, start time, and end time.");
      return;
    }
    if (exitTime <= entryTime) {
      setMessage("End time must be after start time.");
      return;
    }
    const bookingStart = new Date(`${bookingDate}T${entryTime}:00`);
    if (Number.isNaN(bookingStart.getTime()) || bookingStart < new Date()) {
      setMessage("Cannot book a date or time in the past.");
      return;
    }
    if (parking?.openingTime && parking?.closingTime) {
      if (entryTime < parking.openingTime || exitTime > parking.closingTime) {
        setMessage(`Booking must be within parking hours (${parking.openingTime} - ${parking.closingTime}).`);
        return;
      }
    }
    if (!selectedSlot) {
      setMessage("Select an available slot for the chosen vehicle category.");
      return;
    }
    if (!registrationNumber.trim()) {
      setMessage("Enter your vehicle registration number.");
      return;
    }

    let bookingId;
    try {
      const response = await createBooking({
        parkingId: id,
        vehicleType,
        vehicleName,
        registrationNumber,
        slotId: selectedSlot,
        bookingDate,
        entryTime,
        exitTime
      });
      bookingId = response.data.booking._id;
      setMessage(response.data.message);
      const payment = await createCheckoutSession(bookingId);
      if (payment.data.sessionUrl) window.location.href = payment.data.sessionUrl;
      else throw new Error("Stripe did not return a Checkout URL");
    } catch (error) {
      if (bookingId) {
        try {
          await cancelBooking(bookingId);
        } catch {
          setMessage(`${error.response?.data?.message || error.message || "Payment setup failed"}. The temporary reservation could not be released; contact support.`);
          return;
        }
      }
      setMessage(error.response?.data?.message || error.message || "Booking failed");
    }
  };

  const refreshParkingAndReviews = () => {
    getParkingById(id)
      .then((response) => {
        setParking(response.data.parking);
        setReviews(response.data.reviews || []);
      })
      .catch(() => {});
  };

  const handleAddFeedback = async (event) => {
    event.preventDefault();
    setFeedbackMessage("");
    setFeedbackError("");

    const trimmed = newComment.trim();
    if (!newRating || newRating < 1 || newRating > 5) {
      setFeedbackError("Please select a star rating from 1 to 5.");
      return;
    }
    if (!trimmed) {
      setFeedbackError("Please write a comment.");
      return;
    }
    if (trimmed.length > 300) {
      setFeedbackError("Comment must be 300 characters or less.");
      return;
    }

    setSubmittingFeedback(true);
    try {
      const response = await createReview({
        parkingId: id,
        rating: newRating,
        comment: trimmed
      });
      setReviews((items) => [response.data.review, ...items]);
      setParking((prev) =>
        prev
          ? { ...prev, rating: response.data.rating, reviewCount: response.data.reviewCount }
          : prev
      );
      setNewRating(5);
      setNewComment("");
      setFeedbackMessage("Feedback added!");
      refreshParkingAndReviews();
    } catch (err) {
      setFeedbackError(err.response?.data?.message || "Unable to submit feedback.");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const startEditReview = (review) => {
    setEditingReviewId(review._id);
    setEditRating(review.rating);
    setEditComment(review.comment);
    setFeedbackMessage("");
    setFeedbackError("");
  };

  const handleSaveEdit = async (reviewId) => {
    setFeedbackMessage("");
    setFeedbackError("");
    const trimmed = editComment.trim();
    if (!editRating || editRating < 1 || editRating > 5) {
      setFeedbackError("Please select a star rating from 1 to 5.");
      return;
    }
    if (!trimmed) {
      setFeedbackError("Comment cannot be empty.");
      return;
    }
    if (trimmed.length > 300) {
      setFeedbackError("Comment must be 300 characters or less.");
      return;
    }

    setSavingEdit(true);
    try {
      const response = await updateReview(reviewId, {
        rating: editRating,
        comment: trimmed
      });
      setReviews((items) =>
        items.map((item) => (item._id === reviewId ? response.data.review : item))
      );
      setParking((prev) =>
        prev
          ? { ...prev, rating: response.data.rating, reviewCount: response.data.reviewCount }
          : prev
      );
      setEditingReviewId(null);
      setFeedbackMessage("Feedback updated!");
      refreshParkingAndReviews();
    } catch (err) {
      setFeedbackError(err.response?.data?.message || "Unable to update feedback.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteFeedback = async (reviewId) => {
    if (!window.confirm("Delete this feedback?")) return;
    setFeedbackMessage("");
    setFeedbackError("");
    try {
      const response = await deleteReview(reviewId);
      setReviews((items) => items.filter((item) => item._id !== reviewId));
      setParking((prev) =>
        prev
          ? { ...prev, rating: response.data.rating, reviewCount: response.data.reviewCount }
          : prev
      );
      setFeedbackMessage("Feedback deleted.");
      refreshParkingAndReviews();
    } catch (err) {
      setFeedbackError(err.response?.data?.message || "Unable to delete feedback.");
    }
  };

  const vehicleCategories = [
    { id: "Bike", name: "Bike", icon: "🏍️" },
    { id: "Car", name: "Car", icon: "🚗" },
    { id: "Lorry", name: "Lorry", icon: "🚚" },
    { id: "Transport", name: "Transport", icon: "🚐" },
    { id: "Bus", name: "Bus", icon: "🚌" },
    { id: "Traveller", name: "Traveller", icon: "🚐" },
    { id: "Goods Vehicle", name: "Goods Vehicle", icon: "🚛" },
  ];

  const slots = availableSlotsList.map((slot) => ({ id: slot.slotId, status: slot.status }));
  const availableCount = slots.filter((slot) => slot.status === "Available").length;
  const reservedCount = slots.filter((slot) => slot.status === "Reserved").length;
  const facilities = parking?.facilities || [];
  const durationHours = Math.max(
    0,
    (Number(exitTime.slice(0, 2)) + Number(exitTime.slice(3, 5)) / 60) -
      (Number(entryTime.slice(0, 2)) + Number(entryTime.slice(3, 5)) / 60)
  );
  const parkingFee = (parking?.pricePerHour || 0) * durationHours;
  const serviceFee = 10;
  const isHeavyVehicle = ["Bus", "Traveller", "Goods Vehicle", "Lorry", "Transport"].includes(vehicleType);
  const reviewCount = parking?.reviewCount || reviews.length || 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-7xl mx-auto px-5 py-20 text-center text-slate-500">
          Loading parking details...
        </div>
        <Footer />
      </div>
    );
  }

  if (loadError || !parking) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <div className="max-w-3xl mx-auto px-5 py-20 text-center">
          <p className="text-red-600 mb-4">{loadError || "Parking not found."}</p>
          <Link to="/find-parking" className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold">
            Back to Find Parking
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <div className="max-w-7xl mx-auto px-5 py-10">
        <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
          <div>
            <span className={`text-xs font-semibold px-3 py-2 rounded-full ${parking.isActive ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
              {parking.isActive ? "● Available Now" : "Unavailable"}
            </span>

            <h1 className="text-3xl font-bold text-slate-900 mt-4">
              {parking.name}
            </h1>

            <div className="mt-2">
              <StarRating rating={parking.rating} count={reviewCount} />
            </div>

            <p className="text-slate-500 mt-2">
              📍 {[parking.address || parking.location, parking.city, parking.state].filter(Boolean).join(", ")}
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 min-w-[150px]">
              <p className="text-sm text-slate-500">Starting Price</p>
              <h2 className="text-2xl font-bold text-slate-900 mt-2">
                ₹{parking.pricePerHour}
                <span className="text-sm font-normal text-slate-500">/hr</span>
              </h2>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 min-w-[150px]">
              <p className="text-sm text-slate-500">Total Slots</p>
              <h2 className="text-2xl font-bold text-emerald-600 mt-2">
                {parking.totalSlots}
              </h2>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="md:col-span-2">
            {parking.images?.[0] ? (
              <img src={`${apiOrigin}${parking.images[0]}`} alt={parking.name} className="w-full h-[300px] md:h-[380px] object-cover rounded-2xl" />
            ) : (
              <div className="w-full h-[300px] md:h-[380px] rounded-2xl bg-slate-200 flex items-center justify-center text-slate-500">
                No parking image available
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
            {parking.images?.slice(1, 3).map((image) => (
              <img key={image} src={`${apiOrigin}${image}`} alt={parking.name} className="w-full h-[180px] md:h-[182px] object-cover rounded-2xl" />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">
                Parking Overview
              </h2>

              <p className="text-sm text-slate-600 leading-7">
                {parking.description || "No description provided for this parking location."}
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                {[
                  ["Total Slots", parking.totalSlots ?? 0],
                  [`Available (${vehicleType})`, availableCount],
                  [`Reserved (${vehicleType})`, reservedCount],
                  ["Open Hours", parking.openHours || (parking.openingTime && parking.closingTime ? `${parking.openingTime} - ${parking.closingTime}` : "24/7")],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="bg-slate-50 border border-slate-100 rounded-xl p-4"
                  >
                    <p className="text-sm text-slate-500">{label}</p>
                    <h3 className="text-xl font-bold text-slate-900 mt-2">
                      {value}
                    </h3>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Slot Availability for {bookingDate} ({entryTime} - {exitTime})
                  </h2>
                  <p className="text-sm text-slate-500 mt-2">
                    Change the date, time, or vehicle category on the right to refresh slot availability.
                  </p>
                </div>

                <span className="text-xs bg-emerald-50 text-emerald-700 px-3 py-2 rounded-lg whitespace-nowrap">
                  Date &amp; Time Live
                </span>
              </div>

              <div className="flex flex-wrap gap-5 mb-6">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="w-3 h-3 rounded bg-emerald-500"></span>
                  Available
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="w-3 h-3 rounded bg-red-400"></span>
                  Reserved for selected time
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="w-3 h-3 rounded bg-slate-400"></span>
                  Disabled
                </div>
              </div>

              {slotsLoading ? (
                <p className="text-sm text-slate-500 py-6 text-center">Checking slot availability...</p>
              ) : slotsError ? (
                <p className="text-sm text-red-600 py-6 text-center">{slotsError}</p>
              ) : slots.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center">
                  No slots registered for {vehicleType} at this parking.
                </p>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
                  {slots.map((slot) => (
                    <div
                      key={slot.id}
                      className={`border rounded-xl p-4 text-center ${
                        slot.status === "Available"
                          ? "bg-emerald-50 border-emerald-200"
                          : slot.status === "Disabled"
                            ? "bg-slate-100 border-slate-300"
                            : "bg-red-50 border-red-200"
                      }`}
                    >
                      <div className="text-2xl mb-2">
                        {vehicleCategories.find((item) => item.id === vehicleType)?.icon}
                      </div>
                      <p className="font-bold text-slate-800 text-sm">{slot.id}</p>
                      <p
                        className={`text-xs mt-2 ${
                          slot.status === "Available"
                            ? "text-emerald-600"
                            : slot.status === "Disabled"
                              ? "text-slate-500"
                              : "text-red-500"
                        }`}
                      >
                        {slot.status}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-6">
                Facilities &amp; Features
              </h2>

              {facilities.length === 0 ? (
                <p className="text-sm text-slate-500">No facilities listed.</p>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
                  {facilities.map((item) => (
                    <div key={item} className="flex items-center gap-3 text-sm text-slate-700">
                      <span className="w-9 h-9 flex-shrink-0 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                        ✓
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Location</h2>

              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600 text-xl flex-shrink-0">
                  📍
                </div>
                <div>
                  <h3 className="font-semibold text-slate-800">{parking.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    {[parking.address || parking.location, parking.city, parking.state, parking.pinCode].filter(Boolean).join(", ")}
                  </p>
                </div>
              </div>
            </section>

            {/* Customer Ratings & Feedback Section */}
            <section id="feedback" className="bg-white border border-slate-200 rounded-2xl p-6">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <h2 className="text-xl font-bold text-slate-900">
                  Ratings &amp; Feedback
                </h2>
                <StarRating rating={parking.rating} count={reviewCount} />
              </div>

              {feedbackError && (
                <p className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-2.5 rounded-xl">
                  {feedbackError}
                </p>
              )}
              {feedbackMessage && (
                <p className="mb-4 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-2.5 rounded-xl">
                  {feedbackMessage}
                </p>
              )}

              {/* Add Feedback Form */}
              <form
                onSubmit={handleAddFeedback}
                className="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 space-y-3"
              >
                <p className="text-sm font-semibold text-slate-800">Add Feedback</p>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewRating(star)}
                      className={`text-2xl transition ${
                        star <= newRating ? "text-amber-500" : "text-slate-300"
                      }`}
                      aria-label={`Rate ${star} star`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs text-slate-600 ml-2">{newRating}/5</span>
                </div>

                <div>
                  <textarea
                    rows="3"
                    maxLength={300}
                    value={newComment}
                    onChange={(event) => setNewComment(event.target.value)}
                    placeholder="Share your feedback about this parking..."
                    className="w-full border border-slate-200 bg-white rounded-xl p-3 text-sm outline-none focus:border-blue-500"
                  />
                  <p className="text-xs text-slate-400 text-right mt-1">
                    {newComment.length}/300
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60"
                >
                  {submittingFeedback ? "Submitting..." : "Submit Feedback"}
                </button>
              </form>

              {/* Feedback List */}
              {reviews.length === 0 ? (
                <p className="text-sm text-slate-500">
                  No ratings yet. Be the first to share feedback!
                </p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => {
                    const authorId = review.user?._id || review.user;
                    const isMine = storedUser && String(authorId) === String(storedUser._id);
                    const canDelete = isMine || storedUser?.role === "admin";
                    const wasEdited =
                      review.isEdited ||
                      (review.updatedAt &&
                        review.createdAt &&
                        new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 1000);
                    const isEditing = editingReviewId === review._id;

                    return (
                      <div key={review._id} className="border border-slate-100 bg-slate-50 rounded-xl p-4">
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  type="button"
                                  onClick={() => setEditRating(star)}
                                  className={`text-2xl ${
                                    star <= editRating ? "text-amber-500" : "text-slate-300"
                                  }`}
                                >
                                  ★
                                </button>
                              ))}
                              <span className="text-xs text-slate-600 ml-2">{editRating}/5</span>
                            </div>
                            <textarea
                              rows="3"
                              maxLength={300}
                              value={editComment}
                              onChange={(event) => setEditComment(event.target.value)}
                              className="w-full border border-slate-200 bg-white rounded-xl p-3 text-sm outline-none focus:border-blue-500"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  disabled={savingEdit}
                                  onClick={() => handleSaveEdit(review._id)}
                                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-xs font-semibold disabled:opacity-60"
                                >
                                  {savingEdit ? "Saving..." : "Save"}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingReviewId(null)}
                                  className="border border-slate-200 bg-white px-4 py-2 rounded-lg text-xs text-slate-600"
                                >
                                  Cancel
                                </button>
                              </div>
                              <span className="text-xs text-slate-400">{editComment.length}/300</span>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="flex flex-wrap justify-between items-center gap-2">
                              <p className="font-semibold text-sm text-slate-800">
                                {review.user?.username || review.userName || "User"}
                              </p>
                              <div className="flex items-center gap-2">
                                <span className="text-amber-500 text-sm">
                                  {"★".repeat(review.rating)}
                                  <span className="text-slate-300">{"★".repeat(5 - review.rating)}</span>
                                </span>
                                <span className="text-xs text-slate-400">
                                  {new Date(review.createdAt).toLocaleDateString()}
                                </span>
                                {wasEdited && (
                                  <span className="text-[11px] italic text-slate-400">edited</span>
                                )}
                              </div>
                            </div>

                            <p className="text-sm text-slate-600 mt-2 leading-6">
                              {review.comment}
                            </p>

                            {(isMine || canDelete) && (
                              <div className="flex gap-4 mt-3">
                                {isMine && (
                                  <button
                                    type="button"
                                    onClick={() => startEditReview(review)}
                                    className="text-xs font-semibold text-blue-600 hover:underline"
                                  >
                                    Edit
                                  </button>
                                )}
                                {canDelete && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteFeedback(review._id)}
                                    className="text-xs font-semibold text-red-500 hover:underline"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            )}
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>

          {/* Booking Panel */}
          <div className="w-full">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:sticky lg:top-24">
              <h2 className="text-xl font-bold text-slate-900">
                Book Your Parking
              </h2>

              <p className="text-sm text-slate-500 mt-2 mb-6">
                Pick your date, time, and vehicle type first to see live slots
              </p>

              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Vehicle Category
                  </label>

                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {vehicleCategories.map((vehicle) => (
                      <button
                        type="button"
                        key={vehicle.id}
                        onClick={() => {
                          setVehicleType(vehicle.id);
                          setSelectedSlot("");
                        }}
                        className={`border-2 rounded-xl p-3 text-center transition ${
                          vehicleType === vehicle.id
                            ? "border-emerald-500 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                        }`}
                      >
                        <p className="text-2xl">{vehicle.icon}</p>
                        <p className="text-xs font-semibold mt-2">{vehicle.name}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date & Time pickers BEFORE slot selection */}
                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Booking Date
                  </label>
                  <input
                    type="date"
                    min={getTodayStr()}
                    value={bookingDate}
                    onChange={(event) => setBookingDate(event.target.value)}
                    className="w-full border border-slate-200 rounded-xl p-3 mt-2 text-sm text-slate-600 outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      Start Time
                    </label>
                    <input
                      type="time"
                      value={entryTime}
                      onChange={(event) => setEntryTime(event.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-3 mt-2 text-sm text-slate-600 outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      End Time
                    </label>
                    <input
                      type="time"
                      value={exitTime}
                      onChange={(event) => setExitTime(event.target.value)}
                      className="w-full border border-slate-200 rounded-xl p-3 mt-2 text-sm text-slate-600 outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                {parking.openingTime && parking.closingTime && (
                  <p className="text-xs text-slate-500">
                    Parking timings: {parking.openingTime} - {parking.closingTime}
                  </p>
                )}

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Select Available Slot
                  </label>

                  {slotsLoading ? (
                    <p className="text-xs text-slate-500 mt-3">Refreshing slots...</p>
                  ) : slotsError ? (
                    <p className="text-xs text-red-600 mt-3">{slotsError}</p>
                  ) : slots.length === 0 ? (
                    <p className="text-xs text-slate-500 mt-3">No {vehicleType} slots available here.</p>
                  ) : (
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {slots.map((slot) => (
                        <button
                          type="button"
                          key={slot.id}
                          disabled={slot.status !== "Available"}
                          onClick={() => setSelectedSlot(slot.id)}
                          className={`border rounded-lg p-3 text-center text-xs font-semibold ${
                            selectedSlot === slot.id
                              ? "bg-blue-600 text-white border-blue-600"
                              : slot.status === "Available"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-red-50 text-red-400 border-red-200 cursor-not-allowed"
                          }`}
                        >
                          {slot.id}
                        </button>
                      ))}
                    </div>
                  )}

                  <p className="text-xs text-slate-500 mt-2">
                    {selectedSlot
                      ? `Selected Slot: ${selectedSlot}`
                      : "Choose an available parking slot"}
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    value={registrationNumber}
                    onChange={(event) => setRegistrationNumber(event.target.value)}
                    placeholder="KL-01-AB-1234"
                    className="w-full border border-slate-200 rounded-xl p-3 mt-2 text-sm outline-none focus:border-emerald-500"
                  />
                </div>

                {isHeavyVehicle && (
                  <div>
                    <label className="text-sm font-medium text-slate-700">
                      Vehicle Name
                    </label>
                    <input
                      type="text"
                      value={vehicleName}
                      onChange={(event) => setVehicleName(event.target.value)}
                      placeholder="Eg: My Vehicle"
                      className="w-full border border-slate-200 rounded-xl p-3 mt-2 text-sm outline-none focus:border-emerald-500"
                    />
                  </div>
                )}

                <div className="border-t border-slate-200 pt-5 space-y-4">
                  <div className="flex justify-between gap-3 text-sm text-slate-600">
                    <span>Parking Fee ({durationHours.toFixed(1)} hrs)</span>
                    <span>₹{parkingFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-sm text-slate-600">
                    <span>Service Fee</span>
                    <span>₹{serviceFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center gap-3 font-bold text-slate-900 text-lg border-t border-slate-200 pt-4">
                    <span>Total Amount</span>
                    <span>₹{(parkingFee + serviceFee).toFixed(2)}</span>
                  </div>
                </div>

                {message && (
                  <div className="text-sm text-center text-red-600 bg-red-50 border border-red-100 rounded-xl p-3">
                    <p>{message}</p>
                    {showLoginPrompt && (
                      <Link
                        to="/login"
                        state={{ from: location.pathname }}
                        className="inline-block mt-2 bg-blue-600 text-white px-4 py-1.5 rounded-lg text-xs font-semibold"
                      >
                        Login to Continue
                      </Link>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleBooking}
                  disabled={!parking.isActive}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-center font-semibold py-3.5 rounded-xl transition disabled:opacity-50"
                >
                  Book Parking Now
                </button>

                <p className="text-xs text-center text-slate-400">
                  Secure booking · Easy cancellation
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ParkingDetails;

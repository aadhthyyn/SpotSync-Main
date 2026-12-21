import { useEffect, useState } from "react";
import Header from "../component/Header";
import Footer from "../component/Footer";
import { getMyBookings, cancelBooking, createReview, updateReview } from "../services/allAPI";

const isBookingEnded = (booking) => {
  if (booking.status === "Completed") return true;
  if (booking.status === "Cancelled") return false;
  const dateStr = new Date(booking.bookingDate).toISOString().slice(0, 10);
  const endDateTime = new Date(`${dateStr}T${booking.exitTime}:00`);
  return !Number.isNaN(endDateTime.getTime()) && endDateTime <= new Date();
};

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [openReviewId, setOpenReviewId] = useState(null);
  const [ratingValue, setRatingValue] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  const loadBookings = () => {
    setLoading(true);
    setError("");
    getMyBookings()
      .then((response) => setBookings(response.data.bookings || []))
      .catch((err) => setError(err.response?.data?.message || "Unable to load bookings"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    setError("");
    setMessage("");
    try {
      await cancelBooking(id);
      setMessage("Booking cancelled.");
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel booking");
    }
  };

  const openReviewForm = (booking) => {
    setOpenReviewId(booking._id);
    setRatingValue(booking.review?.rating || 5);
    setFeedbackText(booking.review?.comment || "");
    setError("");
    setMessage("");
  };

  const handleReviewSubmit = async (booking) => {
    setError("");
    setMessage("");
    if (!feedbackText.trim()) {
      setError("Please write your feedback before submitting.");
      return;
    }

    setSavingReview(true);
    try {
      if (booking.review?._id) {
        await updateReview(booking.review._id, {
          rating: ratingValue,
          comment: feedbackText.trim()
        });
        setMessage("Feedback updated successfully!");
      } else {
        await createReview({
          bookingId: booking._id,
          parkingId: booking.parking?._id,
          rating: ratingValue,
          comment: feedbackText.trim()
        });
        setMessage("Thank you for your rating and feedback!");
      }
      setOpenReviewId(null);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save feedback");
    } finally {
      setSavingReview(false);
    }
  };

  const count = (status) => bookings.filter((booking) => booking.status === status).length;

  return (
    <>
      <Header />
      <div className="min-h-screen bg-slate-50">
        <section className="max-w-7xl mx-auto px-6 py-10">
          <p className="text-blue-600 font-semibold text-sm">BOOKING MANAGEMENT</p>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mt-2">My Bookings</h1>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
            {[["Total", bookings.length], ["Upcoming", count("Confirmed")], ["Completed", count("Completed")], ["Cancelled", count("Cancelled")]].map(([label, value]) => (
              <div key={label} className="bg-white border border-gray-200 rounded-2xl p-5">
                <p className="text-gray-500 text-sm">{label}</p>
                <h2 className="text-3xl font-bold text-gray-900 mt-3">{value}</h2>
              </div>
            ))}
          </div>
        </section>

        <section className="max-w-7xl mx-auto px-6 pb-12">
          {loading && <p className="text-slate-500">Loading bookings...</p>}
          {error && <p className="text-red-600 mb-5 bg-red-50 border border-red-200 px-4 py-3 rounded-xl text-sm">{error}</p>}
          {message && <p className="text-emerald-700 mb-5 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-sm">{message}</p>}
          {!loading && !error && bookings.length === 0 && (
            <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center text-slate-500">
              You have no parking bookings yet.
            </div>
          )}

          {bookings.map((booking) => {
            const canRate = isBookingEnded(booking);
            const isEditingReview = openReviewId === booking._id;
            return (
              <div key={booking._id} className="bg-white border border-gray-200 rounded-2xl p-5 md:p-6 mb-5">
                <div className="flex flex-wrap justify-between gap-3 border-b border-gray-100 pb-5">
                  <div>
                    <p className="text-xs text-gray-400">BOOKING ID: #{booking.bookingId}</p>
                    <h2 className="text-xl font-bold text-gray-900 mt-2">{booking.parking?.name || "Parking"}</h2>
                    <p className="text-sm text-gray-500 mt-1">📍 {booking.parking?.location || ""}</p>
                  </div>
                  <span className="h-fit px-4 py-2 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                    {booking.status}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 py-5">
                  <div>
                    <p className="text-xs text-gray-400">Parking Date</p>
                    <p className="font-semibold text-gray-800 mt-2">
                      {new Date(booking.bookingDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Parking Time</p>
                    <p className="font-semibold text-gray-800 mt-2">
                      {booking.entryTime} - {booking.exitTime}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Vehicle Type</p>
                    <p className="font-semibold text-gray-800 mt-2">{booking.vehicleType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Parking Slot</p>
                    <p className="font-semibold text-gray-800 mt-2">{booking.slotId}</p>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-4 border-t border-gray-100 pt-5">
                  <div>
                    <p className="text-xs text-gray-400">Total Amount</p>
                    <h3 className="text-2xl font-bold text-gray-900">₹{booking.totalAmount}</h3>
                    <p className="text-xs mt-1 text-slate-500">Payment: {booking.paymentStatus}</p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {canRate && !isEditingReview && (
                      <button
                        type="button"
                        onClick={() => openReviewForm(booking)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg text-sm font-semibold"
                      >
                        {booking.review ? "Edit Feedback" : "Rate & Feedback"}
                      </button>
                    )}
                    {booking.status !== "Cancelled" && booking.status !== "Completed" && !canRate && (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking._id)}
                        className="border border-gray-200 px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-gray-50"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                </div>

                {/* Show existing rating and feedback */}
                {booking.review && !isEditingReview && (
                  <div className="mt-5 bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <div className="flex items-center gap-2">
                      <span className="text-amber-500 text-base">
                        {"★".repeat(booking.review.rating)}
                        <span className="text-slate-300">{"★".repeat(5 - booking.review.rating)}</span>
                      </span>
                      <span className="text-xs text-slate-500">
                        Your rating ({booking.review.rating}/5)
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-2">{booking.review.comment}</p>
                  </div>
                )}

                {/* Rate & Feedback Form */}
                {canRate && isEditingReview && (
                  <div className="mt-5 bg-blue-50/50 border border-blue-100 rounded-xl p-4 space-y-3">
                    <p className="text-sm font-semibold text-slate-800">
                      {booking.review ? "Update Your Rating & Feedback" : "Rate Your Parking Experience"}
                    </p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRatingValue(star)}
                          className={`text-2xl transition ${
                            star <= ratingValue ? "text-amber-500" : "text-slate-300"
                          }`}
                          aria-label={`Rate ${star} star`}
                        >
                          ★
                        </button>
                      ))}
                      <span className="text-xs text-slate-600 ml-2">{ratingValue}/5</span>
                    </div>
                    <textarea
                      rows="3"
                      value={feedbackText}
                      onChange={(event) => setFeedbackText(event.target.value)}
                      placeholder="Write your feedback about this parking location..."
                      className="w-full border border-slate-200 bg-white rounded-xl p-3 text-sm outline-none focus:border-blue-500"
                    />
                    <div className="flex gap-3">
                      <button
                        type="button"
                        disabled={savingReview}
                        onClick={() => handleReviewSubmit(booking)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg text-sm font-semibold disabled:opacity-60"
                      >
                        {savingReview ? "Saving..." : booking.review ? "Update" : "Submit"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setOpenReviewId(null)}
                        className="border border-slate-200 bg-white px-5 py-2 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </div>
      <Footer />
    </>
  );
};

export default MyBookings;

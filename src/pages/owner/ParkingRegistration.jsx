import { useEffect, useState } from "react";
import OwnerSidebar from "../../component/OwnerSidebar";
import { getOwnerParkings, createParking, updateParking, deleteParking } from "../../services/allAPI";

const initialForm = {
  name: "",
  location: "",
  openingTime: "06:00",
  closingTime: "22:00",
  pricePerHour: "20",
  bikeSlots: 0,
  carSlots: 0,
  lorrySlots: 0,
  transportSlots: 0
};

const ParkingRegistration = () => {
  const [form, setForm] = useState(initialForm);
  const [parkings, setParkings] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadParkings = () => {
    setLoading(true);
    setError("");
    getOwnerParkings()
      .then((response) => setParkings(response.data.parkings || []))
      .catch((err) => {
        setParkings([]);
        setError(err.response?.data?.message || "Unable to load registered parkings");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadParkings();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    // Basic validation
    if (!form.name.trim() || !form.location.trim()) {
      setError("Parking name and location are required.");
      return;
    }
    if (!form.openingTime || !form.closingTime) {
      setError("Opening time and closing time are required.");
      return;
    }
    if (form.closingTime <= form.openingTime) {
      setError("Closing time must be after opening time.");
      return;
    }

    const bike = Number(form.bikeSlots);
    const car = Number(form.carSlots);
    const lorry = Number(form.lorrySlots);
    const transport = Number(form.transportSlots);
    const price = Number(form.pricePerHour);

    if (
      [bike, car, lorry, transport, price].some(
        (num) => Number.isNaN(num) || num < 0
      )
    ) {
      setError("Slot counts and price must be 0 or greater.");
      return;
    }
    if (bike + car + lorry + transport < 1) {
      setError("Please add at least 1 parking slot.");
      return;
    }

    const vehicleCapacities = {
      Bike: bike,
      Car: car,
      Lorry: lorry,
      Transport: transport
    };

    const payload = {
      name: form.name.trim(),
      location: form.location.trim(),
      address: form.location.trim(),
      area: form.location.trim(),
      openingTime: form.openingTime,
      closingTime: form.closingTime,
      openHours: `${form.openingTime} - ${form.closingTime}`,
      pricePerHour: price,
      vehicleCapacities,
      vehicleTypes: Object.keys(vehicleCapacities).filter(
        (key) => vehicleCapacities[key] > 0
      )
    };

    setSubmitting(true);
    try {
      if (editingId) {
        await updateParking(editingId, payload);
        setMessage("Parking registration updated successfully.");
      } else {
        await createParking(payload);
        setMessage("Parking registered successfully! Waiting for admin approval.");
      }
      setForm(initialForm);
      setEditingId(null);
      loadParkings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save parking registration");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (parking) => {
    setEditingId(parking._id);
    setError("");
    setMessage("");
    setForm({
      name: parking.name || "",
      location: parking.location || "",
      openingTime: parking.openingTime || "06:00",
      closingTime: parking.closingTime || "22:00",
      pricePerHour: String(parking.pricePerHour ?? 0),
      bikeSlots: parking.vehicleCapacities?.Bike || 0,
      carSlots: parking.vehicleCapacities?.Car || 0,
      lorrySlots: parking.vehicleCapacities?.Lorry || 0,
      transportSlots: parking.vehicleCapacities?.Transport || 0
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (parking) => {
    if (!window.confirm(`Delete "${parking.name}"?`)) return;
    setError("");
    setMessage("");
    try {
      await deleteParking(parking._id);
      setMessage("Parking deleted successfully.");
      if (editingId === parking._id) {
        setEditingId(null);
        setForm(initialForm);
      }
      loadParkings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete parking");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  const statusBadge = (status) => {
    if (status === "Pending") return "bg-orange-50 text-orange-700";
    if (status === "Rejected") return "bg-red-50 text-red-700";
    return "bg-emerald-50 text-emerald-700";
  };

  return (
    <>
      <OwnerSidebar />
      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900">
              Parking Registration
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Register your parking space. Newly registered parkings appear in
              Admin Pending Approvals before going live to users.
            </p>
          </div>

          {error && (
            <div className="mb-5 text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}
          {message && (
            <div className="mb-5 text-sm text-blue-700 bg-blue-50 border border-blue-200 px-4 py-3 rounded-xl">
              {message}
            </div>
          )}

          {/* Registration Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-slate-200 rounded-2xl p-6 mb-8 shadow-sm"
          >
            <h2 className="text-lg font-bold text-slate-900 mb-5">
              {editingId ? "Edit Registered Parking" : "Register New Parking"}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Parking Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  placeholder="Eg: City Center Parking"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  required
                  value={form.location}
                  onChange={(event) => setForm({ ...form, location: event.target.value })}
                  placeholder="Eg: MG Road, Thiruvananthapuram"
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Opening Time *
                </label>
                <input
                  type="time"
                  required
                  value={form.openingTime}
                  onChange={(event) => setForm({ ...form, openingTime: event.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Closing Time *
                </label>
                <input
                  type="time"
                  required
                  value={form.closingTime}
                  onChange={(event) => setForm({ ...form, closingTime: event.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Price per Hour (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.pricePerHour}
                  onChange={(event) => setForm({ ...form, pricePerHour: event.target.value })}
                  className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-sm font-semibold text-slate-800 mb-3">
                Number of Slots by Vehicle Type
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Bike Slots
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.bikeSlots}
                    onChange={(event) => setForm({ ...form, bikeSlots: event.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Car Slots
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.carSlots}
                    onChange={(event) => setForm({ ...form, carSlots: event.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Lorry Slots
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.lorrySlots}
                    onChange={(event) => setForm({ ...form, lorrySlots: event.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-2">
                    Transport (Bus/Van) Slots
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.transportSlots}
                    onChange={(event) => setForm({ ...form, transportSlots: event.target.value })}
                    className="w-full border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl text-sm font-semibold disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : editingId
                    ? "Update Parking"
                    : "Register Parking"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="border border-slate-200 px-6 py-3 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          {/* Registered Parkings Table */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-5 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">
                My Registered Parkings
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                View approval status, edit details, or remove your parking locations.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px] text-left">
                <thead className="bg-slate-50 text-sm text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Parking Name</th>
                    <th className="px-6 py-4 font-medium">Location</th>
                    <th className="px-6 py-4 font-medium">Timings</th>
                    <th className="px-6 py-4 font-medium">Slots (Bike / Car / Lorry / Transport)</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {loading ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                        Loading registered parkings...
                      </td>
                    </tr>
                  ) : parkings.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-slate-500">
                        No data available
                      </td>
                    </tr>
                  ) : (
                    parkings.map((parking) => (
                      <tr key={parking._id} className="hover:bg-slate-50">
                        <td className="px-6 py-5 font-semibold text-slate-800">
                          {parking.name}
                        </td>
                        <td className="px-6 py-5 text-slate-600">
                          {parking.location}
                        </td>
                        <td className="px-6 py-5 text-slate-600">
                          {parking.openHours ||
                            (parking.openingTime && parking.closingTime
                              ? `${parking.openingTime} - ${parking.closingTime}`
                              : "24/7")}
                        </td>
                        <td className="px-6 py-5 text-slate-600">
                          {parking.vehicleCapacities?.Bike || 0} /{" "}
                          {parking.vehicleCapacities?.Car || 0} /{" "}
                          {parking.vehicleCapacities?.Lorry || 0} /{" "}
                          {parking.vehicleCapacities?.Transport || 0}
                          <span className="text-xs text-slate-400 ml-2">
                            ({parking.totalSlots} total)
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${statusBadge(
                              parking.approvalStatus || "Approved"
                            )}`}
                          >
                            {parking.approvalStatus || "Approved"}
                          </span>
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex gap-3">
                            <button
                              onClick={() => handleEdit(parking)}
                              className="text-blue-600 hover:underline font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(parking)}
                              className="text-red-500 hover:underline font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ParkingRegistration;

import { useEffect, useState } from "react";
import OwnerSidebar from "../../component/OwnerSidebar";
import { getOwnerParkings, createParking, updateParking, deleteParking } from "../../services/allAPI";

const emptyForm = {
  name: "",
  address: "",
  area: "",
  city: "",
  state: "",
  pinCode: "",
  parkingType: "Open",
  pricePerHour: "",
  openingTime: "06:00",
  closingTime: "22:00",
  Bike: 0,
  Car: 0,
  Lorry: 0,
  Transport: 0
};

const ManageParking = () => {
  const [parkings, setParkings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const load = () => {
    setLoading(true);
    setError("");
    getOwnerParkings()
      .then((response) => setParkings(response.data.parkings || []))
      .catch((err) => {
        setParkings([]);
        setError(err.response?.data?.message || "Unable to load parkings");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (parking) => {
    setEditingId(parking._id);
    setForm({
      name: parking.name || "",
      address: parking.address || "",
      area: parking.area || "",
      city: parking.city || "",
      state: parking.state || "",
      pinCode: parking.pinCode || "",
      parkingType: parking.parkingType || "Open",
      pricePerHour: parking.pricePerHour ?? "",
      openingTime: parking.openingTime || "06:00",
      closingTime: parking.closingTime || "22:00",
      Bike: parking.vehicleCapacities?.Bike || 0,
      Car: parking.vehicleCapacities?.Car || 0,
      Lorry: parking.vehicleCapacities?.Lorry || 0,
      Transport: parking.vehicleCapacities?.Transport || 0
    });
    setMessage("");
    setShowForm(true);
  };

  const submitParking = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (form.openingTime && form.closingTime && form.closingTime <= form.openingTime) {
      setError("Closing time must be after opening time.");
      return;
    }

    const vehicleCapacities = {
      Bike: Math.max(0, Number(form.Bike) || 0),
      Car: Math.max(0, Number(form.Car) || 0),
      Lorry: Math.max(0, Number(form.Lorry) || 0),
      Transport: Math.max(0, Number(form.Transport) || 0)
    };
    const vehicleTypes = Object.keys(vehicleCapacities).filter((item) => vehicleCapacities[item] > 0);
    const location = [form.area, form.city].filter(Boolean).join(", ") || form.address || form.name;

    const payload = {
      name: form.name.trim(),
      location,
      address: form.address.trim(),
      area: form.area.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
      parkingType: form.parkingType,
      pricePerHour: Number(form.pricePerHour) || 0,
      openingTime: form.openingTime,
      closingTime: form.closingTime,
      openHours: `${form.openingTime} - ${form.closingTime}`,
      vehicleCapacities,
      vehicleTypes
    };

    try {
      if (editingId) {
        await updateParking(editingId, payload);
        setMessage("Parking location updated.");
      } else {
        await createParking(payload);
        setMessage("Parking location created (pending admin approval).");
      }
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save parking");
    }
  };

  const toggleActive = async (parking) => {
    setError("");
    try {
      await updateParking(parking._id, { isActive: !parking.isActive });
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update parking status");
    }
  };

  const removeParking = async (parking) => {
    if (!window.confirm(`Delete ${parking.name}?`)) return;
    setError("");
    try {
      await deleteParking(parking._id);
      setMessage("Parking location deleted.");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete parking");
    }
  };

  const totalSlots = parkings.reduce((sum, item) => sum + (item.totalSlots || 0), 0);
  const availableSlots = parkings.reduce((sum, item) => sum + (item.availableSlots || 0), 0);
  const occupiedSlots = Math.max(0, totalSlots - availableSlots);

  const filteredParkings = parkings.filter((parking) => {
    const q = search.toLowerCase();
    return (
      !q ||
      parking.name?.toLowerCase().includes(q) ||
      parking.location?.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <OwnerSidebar />
      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Manage Parking
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Add, manage and monitor your parking locations.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl font-medium"
          >
            + Add New Parking
          </button>
        </div>

        {error && <p className="mb-5 text-sm text-red-600">{error}</p>}
        {message && (
          <p className="mb-5 text-sm text-blue-700 bg-blue-50 border border-blue-100 px-4 py-3 rounded-lg">
            {message}
          </p>
        )}

        {showForm && (
          <form
            onSubmit={submitParking}
            className="bg-white border border-slate-200 rounded-xl p-6 mb-8 grid md:grid-cols-2 gap-4"
          >
            <h2 className="md:col-span-2 text-lg font-bold text-slate-900">
              {editingId ? "Edit Parking Location" : "Add New Parking Location"}
            </h2>
            {[
              ["name", "Parking name"],
              ["address", "Address"],
              ["area", "Area"],
              ["city", "City"],
              ["state", "State"],
              ["pinCode", "PIN code"],
              ["pricePerHour", "Price per hour (₹)"]
            ].map(([field, label]) => (
              <label key={field} className="text-sm text-slate-600">
                {label}
                <input
                  required={field === "name" || field === "pricePerHour"}
                  type={field === "pricePerHour" ? "number" : "text"}
                  min={field === "pricePerHour" ? "0" : undefined}
                  value={form[field]}
                  onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                  className="mt-2 w-full border border-slate-200 rounded-lg px-4 py-2.5"
                />
              </label>
            ))}

            <label className="text-sm text-slate-600">
              Parking Type
              <select
                value={form.parkingType}
                onChange={(event) => setForm({ ...form, parkingType: event.target.value })}
                className="mt-2 w-full border border-slate-200 rounded-lg px-4 py-2.5 bg-white"
              >
                <option value="Open">Open</option>
                <option value="Covered">Covered</option>
              </select>
            </label>

            <label className="text-sm text-slate-600">
              Opening Time
              <input
                type="time"
                required
                value={form.openingTime}
                onChange={(event) => setForm({ ...form, openingTime: event.target.value })}
                className="mt-2 w-full border border-slate-200 rounded-lg px-4 py-2.5"
              />
            </label>

            <label className="text-sm text-slate-600">
              Closing Time
              <input
                type="time"
                required
                value={form.closingTime}
                onChange={(event) => setForm({ ...form, closingTime: event.target.value })}
                className="mt-2 w-full border border-slate-200 rounded-lg px-4 py-2.5"
              />
            </label>

            {["Bike", "Car", "Lorry", "Transport"].map((vehicle) => (
              <label key={vehicle} className="text-sm text-slate-600">
                {vehicle} slots
                <input
                  type="number"
                  min="0"
                  value={form[vehicle]}
                  onChange={(event) => setForm({ ...form, [vehicle]: event.target.value })}
                  className="mt-2 w-full border border-slate-200 rounded-lg px-4 py-2.5"
                />
              </label>
            ))}

            <div className="md:col-span-2 flex gap-3 pt-2">
              <button
                type="submit"
                className="bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold"
              >
                {editingId ? "Update Parking" : "Create Parking"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="border border-slate-200 px-5 py-3 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Locations</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">{parkings.length}</h2>
            <p className="text-xs text-blue-600 mt-2">Parking areas</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Slots</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">{totalSlots}</h2>
            <p className="text-xs text-slate-500 mt-2">Across all locations</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Available Slots</p>
            <h2 className="text-3xl font-bold text-blue-600 mt-2">{availableSlots}</h2>
            <p className="text-xs text-slate-500 mt-2">Currently available</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Occupied / Reserved</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">{occupiedSlots}</h2>
            <p className="text-xs text-slate-500 mt-2">Not available</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Your Parking Locations
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Overview of all your registered parking areas.
              </p>
            </div>

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search parking..."
              className="border border-slate-200 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[750px]">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="px-6 py-4 font-medium">Parking Name</th>
                  <th className="px-6 py-4 font-medium">Timings</th>
                  <th className="px-6 py-4 font-medium">Total Slots</th>
                  <th className="px-6 py-4 font-medium">Available</th>
                  <th className="px-6 py-4 font-medium">Price / Hour</th>
                  <th className="px-6 py-4 font-medium">Approval</th>
                  <th className="px-6 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                      Loading parking locations...
                    </td>
                  </tr>
                ) : filteredParkings.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  filteredParkings.map((parking) => (
                    <tr key={parking._id} className="hover:bg-slate-50">
                      <td className="px-6 py-5">
                        <h3 className="font-semibold text-slate-800">{parking.name}</h3>
                        <p className="text-xs text-slate-500 mt-1">{parking.location}</p>
                      </td>
                      <td className="px-6 py-5 text-sm text-slate-600">
                        {parking.openHours || "24/7"}
                      </td>
                      <td className="px-6 py-5 text-sm">{parking.totalSlots}</td>
                      <td className="px-6 py-5 text-sm font-semibold text-blue-600">
                        {parking.availableSlots}
                      </td>
                      <td className="px-6 py-5 text-sm">₹{parking.pricePerHour}</td>
                      <td className="px-6 py-5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            parking.approvalStatus === "Pending"
                              ? "bg-orange-50 text-orange-700"
                              : parking.approvalStatus === "Rejected"
                                ? "bg-red-50 text-red-700"
                                : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {parking.approvalStatus || "Approved"}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex gap-3">
                          <button
                            onClick={() => openEditForm(parking)}
                            className="text-blue-600 text-sm hover:underline"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => toggleActive(parking)}
                            className="text-slate-600 text-sm hover:underline"
                          >
                            {parking.isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            onClick={() => removeParking(parking)}
                            className="text-red-500 text-sm hover:underline"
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
    </>
  );
};

export default ManageParking;

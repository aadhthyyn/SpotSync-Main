
import { useEffect, useState } from "react";
import OwnerSidebar from "../../component/OwnerSidebar";
import { getOwnerBookings, updateBookingStatus } from "../../services/allAPI";

const OwnerBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const loadBookings = () => {
    setLoading(true);
    setError("");
    getOwnerBookings()
      .then((response) => setBookings(response.data.bookings || []))
      .catch((err) => {
        setBookings([]);
        setError(err.response?.data?.message || "Unable to load bookings");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleStatusChange = async (id, nextStatus) => {
    setError("");
    try {
      await updateBookingStatus(id, nextStatus);
      setBookings((items) =>
        items.map((item) => (item._id === id ? { ...item, status: nextStatus } : item))
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update booking status");
    }
  };

  const filteredBookings = bookings.filter((booking) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      booking.bookingId?.toLowerCase().includes(q) ||
      booking.user?.username?.toLowerCase().includes(q) ||
      booking.user?.email?.toLowerCase().includes(q) ||
      booking.parking?.name?.toLowerCase().includes(q);
    const matchesStatus = !statusFilter || booking.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedBookings = filteredBookings.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  const statusBadgeClass = (status) => {
    if (status === "Active") return "bg-emerald-50 text-emerald-700";
    if (status === "Completed") return "bg-slate-100 text-slate-600";
    if (status === "Cancelled") return "bg-red-50 text-red-600";
    return "bg-blue-50 text-blue-700";
  };

  return (
    <>
      <OwnerSidebar />
      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Parking Bookings
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              View and manage customer parking reservations.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600">
            <span className="text-blue-600 font-semibold">Today:</span> {todayFormatted}
          </div>
        </div>

        {error && <p className="mb-5 text-sm text-red-600">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Bookings</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">{bookings.length}</h2>
            <p className="text-xs text-blue-600 mt-2">All reservations</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Confirmed</p>
            <h2 className="text-3xl font-bold text-blue-600 mt-2">
              {bookings.filter((item) => item.status === "Confirmed").length}
            </h2>
            <p className="text-xs text-slate-500 mt-2">Successfully booked</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Active Bookings</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-2">
              {bookings.filter((item) => item.status === "Active").length}
            </h2>
            <p className="text-xs text-slate-500 mt-2">Currently parked</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Cancelled</p>
            <h2 className="text-3xl font-bold text-red-500 mt-2">
              {bookings.filter((item) => item.status === "Cancelled").length}
            </h2>
            <p className="text-xs text-slate-500 mt-2">Cancelled reservations</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">All Bookings</h2>
              <p className="text-sm text-slate-500 mt-1">
                Details of customer parking reservations.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search customer or ID..."
                className="border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500"
              />

              <select
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
                className="border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500 bg-white"
              >
                <option value="">All Bookings</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Active">Active</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50 text-slate-500 text-sm">
                <tr>
                  <th className="px-6 py-4 font-medium">Booking ID</th>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Parking Location</th>
                  <th className="px-6 py-4 font-medium">Date &amp; Time</th>
                  <th className="px-6 py-4 font-medium">Slot</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-sm text-slate-500">
                      Loading bookings...
                    </td>
                  </tr>
                ) : paginatedBookings.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-sm text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  paginatedBookings.map((booking) => (
                    <tr key={booking._id} className="hover:bg-slate-50">
                      <td className="px-6 py-5">
                        <span className="text-sm font-semibold text-blue-600">
                          #{booking.bookingId}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <h3 className="text-sm font-semibold text-slate-800">
                          {booking.user?.username || "Customer"}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {booking.user?.email || ""}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-700">
                        {booking.parking?.name || "Parking"}
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm text-slate-700">
                          {new Date(booking.bookingDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {booking.entryTime} - {booking.exitTime}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-700">
                        {booking.slotId}
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                        ₹{booking.totalAmount}
                      </td>

                      <td className="px-6 py-5">
                        <select
                          value={booking.status}
                          onChange={(event) =>
                            handleStatusChange(booking._id, event.target.value)
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-medium outline-none cursor-pointer ${statusBadgeClass(
                            booking.status
                          )}`}
                        >
                          <option value="Confirmed">Confirmed</option>
                          <option value="Active">Active</option>
                          <option value="Completed">Completed</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-5 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-sm text-slate-500">
              Showing {paginatedBookings.length} of {filteredBookings.length} booking(s)
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="border border-slate-200 px-4 py-2 rounded-lg text-sm text-slate-600 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="border border-slate-200 px-4 py-2 rounded-lg text-sm text-slate-600 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OwnerBookings;

import { useEffect, useState } from "react";
import AdminNavbar from "../../component/AdminNavbar";
import { getAdminDashboard, updateAdminParkingApproval, getAdminReviews } from "../../services/allAPI";

const AdminDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("daily");
  const [actionMessage, setActionMessage] = useState("");

  const loadDashboard = () => {
    setLoading(true);
    setError("");
    Promise.all([getAdminDashboard(), getAdminReviews()])
      .then(([dashRes, reviewRes]) => {
        setDashboard(dashRes.data);
        setReviews(reviewRes.data.reviews || []);
      })
      .catch((err) => {
        setDashboard(null);
        setError(err.response?.data?.message || "Unable to load admin dashboard");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleApproval = async (id, status) => {
    setActionMessage("");
    try {
      await updateAdminParkingApproval(id, status);
      setActionMessage(`Parking ${status.toLowerCase()} successfully.`);
      loadDashboard();
    } catch (err) {
      setActionMessage(err.response?.data?.message || "Unable to update approval status");
    }
  };

  // Pick real grouped revenue values for the selected Daily / Monthly / Yearly toggle
  const currentPeriodData = dashboard?.revenueByPeriod?.[period] || {
    totalRevenue: 0,
    commission: 0,
    ownerEarnings: 0,
    bookingCount: 0,
    chart: []
  };
  const maxChartRevenue = Math.max(
    1,
    ...currentPeriodData.chart.map((item) => item.revenue)
  );
  const periodLabel =
    period === "daily" ? "last 7 days" : period === "monthly" ? "last 6 months" : "last 5 years";

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-slate-50 p-6 md:p-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
          <p className="text-slate-500 mt-2">
            Manage and monitor the SpotSync platform.
          </p>
        </div>

        {loading && <p className="text-slate-500 mb-6">Loading dashboard data...</p>}
        {error && <p className="text-red-600 mb-6">{error}</p>}
        {actionMessage && (
          <p className="mb-6 text-sm text-blue-700 bg-blue-50 border border-blue-100 px-4 py-3 rounded-lg">
            {actionMessage}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Total Users</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-3">{dashboard?.totalUsers ?? 0}</h2>
            <p className="text-sm text-green-600 mt-2">Registered users</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Parking Owners</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-3">{dashboard?.owners ?? 0}</h2>
            <p className="text-sm text-green-600 mt-2">Registered owners</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Parking Locations</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-3">{dashboard?.locations ?? 0}</h2>
            <p className="text-sm text-slate-500 mt-2">Listed locations</p>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Total Bookings</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-3">{dashboard?.bookings ?? 0}</h2>
            <p className="text-sm text-green-600 mt-2">All time bookings</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-6">
              Platform Overview
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="bg-blue-50 rounded-xl p-5">
                <p className="text-sm text-blue-600">Today&apos;s Bookings</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {dashboard?.todayBookings ?? 0}
                </h3>
              </div>

              <div className="bg-green-50 rounded-xl p-5">
                <p className="text-sm text-green-600">Today&apos;s Revenue</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  ₹{(dashboard?.todayRevenue ?? 0).toFixed(2)}
                </h3>
              </div>

              <div className="bg-orange-50 rounded-xl p-5">
                <p className="text-sm text-orange-600">Pending Approvals</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {dashboard?.pendingApprovals ?? 0}
                </h3>
              </div>

              <div className="bg-purple-50 rounded-xl p-5">
                <p className="text-sm text-purple-600">Active Parking Slots</p>
                <h3 className="text-3xl font-bold text-slate-800 mt-2">
                  {dashboard?.activeParkingSlots ?? 0}
                </h3>
                <p className="text-xs text-purple-700 mt-1">
                  {dashboard?.availableParkingSlots ?? 0} currently available
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-800 mb-6">
              Account Summary
            </h2>

            <div className="space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <span className="text-sm text-slate-600">Active Users</span>
                <span className="font-semibold text-slate-800">{dashboard?.activeUsers ?? 0}</span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <span className="text-sm text-slate-600">Blocked Users</span>
                <span className="font-semibold text-red-600">{dashboard?.blockedUsers ?? 0}</span>
              </div>

              <div className="flex justify-between items-center border-b border-slate-100 pb-4">
                <span className="text-sm text-slate-600">Active Owners</span>
                <span className="font-semibold text-slate-800">{dashboard?.activeOwners ?? 0}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Blocked Owners</span>
                <span className="font-semibold text-orange-600">{dashboard?.blockedOwners ?? 0}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mb-8">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Revenue Overview
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Real booking revenue and admin commission ({periodLabel})
              </p>
            </div>

            <div className="flex bg-slate-100 rounded-lg p-1 w-fit">
              {["daily", "monthly", "yearly"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPeriod(option)}
                  className={`px-5 py-2 rounded-md text-sm font-semibold capitalize transition ${
                    period === option
                      ? "bg-blue-600 text-white shadow"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="border border-slate-200 rounded-xl p-5">
              <p className="text-sm text-slate-500">Total Parking Revenue</p>
              <h3 className="text-2xl font-bold text-blue-600 mt-3">
                ₹{currentPeriodData.totalRevenue.toFixed(2)}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                {period.charAt(0).toUpperCase() + period.slice(1)} successful payments
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5">
              <p className="text-sm text-slate-500">Admin Commission</p>
              <h3 className="text-2xl font-bold text-green-600 mt-3">
                ₹{currentPeriodData.commission.toFixed(2)}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                10% platform commission
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5">
              <p className="text-sm text-slate-500">Owner Earnings</p>
              <h3 className="text-2xl font-bold text-purple-600 mt-3">
                ₹{currentPeriodData.ownerEarnings.toFixed(2)}
              </h3>
              <p className="text-xs text-slate-500 mt-2">90% owner share</p>
            </div>

            <div className="border border-slate-200 rounded-xl p-5">
              <p className="text-sm text-slate-500">Bookings ({period})</p>
              <h3 className="text-2xl font-bold text-orange-600 mt-3">
                {currentPeriodData.bookingCount}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                All-time total: {dashboard?.bookings ?? 0}
              </p>
            </div>
          </div>

          <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-5">
            <p className="text-sm font-medium text-slate-700 mb-4">
              Revenue Chart ({periodLabel})
            </p>
            {currentPeriodData.chart.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-8">No data available</p>
            ) : (
              <div className="flex items-end justify-between gap-3 h-48 border-b border-slate-200 px-2">
                {currentPeriodData.chart.map((item) => {
                  const heightPercent = item.revenue > 0 ? Math.max(10, Math.round((item.revenue / maxChartRevenue) * 100)) : 4;
                  return (
                    <div key={item.label} className="flex-1 flex flex-col items-center justify-end h-full gap-2">
                      <span className="text-xs text-slate-600 font-medium">₹{item.revenue}</span>
                      <div
                        className="w-full max-w-12 bg-blue-500 rounded-t-md transition-all"
                        style={{ height: `${heightPercent}%` }}
                        title={`${item.label}: ₹${item.revenue} (${item.bookings} bookings)`}
                      ></div>
                      <span className="text-xs text-slate-500 truncate max-w-full">{item.label}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Pending Parking Approvals */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mb-8">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Pending Parking Approvals
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Review owner-registered parkings before showing them to users
              </p>
            </div>
            <p className="text-sm text-orange-600 font-medium">
              Pending: {dashboard?.pendingApprovals ?? 0}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-4 px-3">Parking Name</th>
                  <th className="py-4 px-3">Location</th>
                  <th className="py-4 px-3">Owner</th>
                  <th className="py-4 px-3">Timings</th>
                  <th className="py-4 px-3">Slots</th>
                  <th className="py-4 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {(!dashboard?.pendingParkings || dashboard.pendingParkings.length === 0) ? (
                  <tr>
                    <td colSpan="6" className="py-6 text-center text-slate-500">
                      No pending approvals
                    </td>
                  </tr>
                ) : (
                  dashboard.pendingParkings.map((parking) => (
                    <tr key={parking._id} className="border-b border-slate-100">
                      <td className="py-4 px-3 font-medium text-slate-800">{parking.name}</td>
                      <td className="py-4 px-3 text-slate-600">{parking.location}</td>
                      <td className="py-4 px-3 text-slate-600">
                        {parking.owner?.username || "Unknown"}
                      </td>
                      <td className="py-4 px-3 text-slate-600">
                        {parking.openHours || (parking.openingTime && parking.closingTime ? `${parking.openingTime} - ${parking.closingTime}` : "24/7")}
                      </td>
                      <td className="py-4 px-3 text-slate-600">{parking.totalSlots}</td>
                      <td className="py-4 px-3 flex gap-3">
                        <button
                          onClick={() => handleApproval(parking._id, "Approved")}
                          className="text-emerald-600 hover:text-emerald-800 font-medium"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleApproval(parking._id, "Rejected")}
                          className="text-red-600 hover:text-red-800 font-medium"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                Recent Registered Users
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Latest users registered on SpotSync
              </p>
            </div>

            <p className="text-sm text-blue-600 font-medium">
              Total Users: {dashboard?.totalUsers ?? 0}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-4 px-3">User</th>
                  <th className="py-4 px-3">Email</th>
                  <th className="py-4 px-3">Joined Date</th>
                  <th className="py-4 px-3">Role</th>
                  <th className="py-4 px-3">Status</th>
                </tr>
              </thead>

              <tbody className="text-sm">
                {(!dashboard?.recentUsers || dashboard.recentUsers.length === 0) ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  dashboard.recentUsers.map((user) => (
                    <tr key={user._id} className="border-b border-slate-100">
                      <td className="py-4 px-3 font-medium text-slate-800">
                        {user.username}
                      </td>
                      <td className="py-4 px-3 text-slate-600">{user.email}</td>
                      <td className="py-4 px-3 text-slate-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-3 text-slate-600 capitalize">{user.role}</td>
                      <td className="py-4 px-3">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            user.status === "Blocked"
                              ? "bg-red-100 text-red-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {user.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* All Platform Ratings & Feedback */}
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm mt-8">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-800">
                All Ratings &amp; Feedback
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Reviews submitted by users across all parking locations
              </p>
            </div>
            <p className="text-sm text-blue-600 font-medium">
              Total Reviews: {reviews.length}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-4 px-3">User</th>
                  <th className="py-4 px-3">Parking</th>
                  <th className="py-4 px-3">Rating</th>
                  <th className="py-4 px-3">Feedback</th>
                  <th className="py-4 px-3">Date</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {reviews.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  reviews.map((review) => (
                    <tr key={review._id} className="border-b border-slate-100">
                      <td className="py-4 px-3 font-medium text-slate-800">
                        {review.user?.username || "User"}
                      </td>
                      <td className="py-4 px-3 text-slate-600">
                        {review.parking?.name || "Parking"}
                      </td>
                      <td className="py-4 px-3 text-amber-500 whitespace-nowrap">
                        {"★".repeat(review.rating)}
                        <span className="text-slate-300">{"★".repeat(5 - review.rating)}</span>
                      </td>
                      <td className="py-4 px-3 text-slate-700">{review.comment}</td>
                      <td className="py-4 px-3 text-slate-500">
                        {new Date(review.createdAt).toLocaleDateString()}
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

export default AdminDashboard;

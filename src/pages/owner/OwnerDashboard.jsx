import { useEffect, useState } from "react";
import OwnerSidebar from "../../component/OwnerSidebar";
import { getOwnerDashboard, getOwnerReviews } from "../../services/allAPI";

const OwnerDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("monthly");
  const [chartPeriod, setChartPeriod] = useState("daily");

  useEffect(() => {
    setLoading(true);
    setError("");
    Promise.all([getOwnerDashboard(), getOwnerReviews()])
      .then(([dashRes, reviewRes]) => {
        setDashboard(dashRes.data);
        setReviews(reviewRes.data.reviews || []);
      })
      .catch((err) => {
        setDashboard(null);
        setError(err.response?.data?.message || "Unable to load owner dashboard");
      })
      .finally(() => setLoading(false));
  }, []);

  const periodData = dashboard?.revenueByPeriod?.[period] || {
    totalRevenue: 0,
    commission: 0,
    ownerEarnings: 0,
    bookingCount: 0,
    chart: []
  };

  const chartData = dashboard?.revenueByPeriod?.[chartPeriod]?.chart || [];
  const maxChartRevenue = Math.max(1, ...chartData.map((item) => item.revenue));

  const totalSlots = dashboard?.totalSlots ?? 0;
  const availableSlots = dashboard?.availableSlots ?? 0;
  const occupiedSlots = dashboard?.occupiedSlots ?? 0;
  const availablePercent = totalSlots > 0 ? Math.round((availableSlots / totalSlots) * 100) : 0;

  const todayFormatted = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <>
      <OwnerSidebar />

      <div className="min-h-screen bg-slate-50 p-5 md:p-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Owner Dashboard
            </h1>
            <p className="text-sm text-slate-500 mt-2">
              Welcome back! Here&apos;s what&apos;s happening with your parking business.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-600">
            <span className="text-blue-600 font-semibold">Today:</span> {todayFormatted}
          </div>
        </div>

        {loading && <p className="text-slate-500 mb-6">Loading dashboard data...</p>}
        {error && <p className="text-red-600 mb-6">{error}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Revenue</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-3">
              ₹{(dashboard?.totalRevenue ?? 0).toFixed(2)}
            </h2>
            <p className="text-xs text-blue-600 mt-2">All successful payments</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Bookings</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-3">
              {dashboard?.totalBookings ?? 0}
            </h2>
            <p className="text-xs text-blue-600 mt-2">All time bookings</p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Total Parking Slots</p>
            <h2 className="text-3xl font-bold text-slate-900 mt-3">{totalSlots}</h2>
            <p className="text-xs text-slate-500 mt-2">
              Across {dashboard?.parkings?.length ?? 0} location(s)
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <p className="text-sm text-slate-500">Available Slots</p>
            <h2 className="text-3xl font-bold text-blue-600 mt-3">{availableSlots}</h2>
            <p className="text-xs text-slate-500 mt-2">Currently available</p>
          </div>
        </div>

        {/* Revenue and Commission Overview */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 md:p-6 mb-8">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Revenue &amp; Commission Overview
              </h2>
              <p className="text-sm text-slate-500 mt-1">
                Your parking revenue after SpotSync commission ({period}).
              </p>
            </div>

            <div className="flex gap-2">
              {["daily", "monthly", "yearly"].map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPeriod(option)}
                  className={`px-4 py-2 text-sm rounded-lg capitalize transition ${
                    period === option
                      ? "bg-blue-600 text-white"
                      : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <p className="text-sm text-slate-500">Total Parking Revenue</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-3">
                ₹{periodData.totalRevenue.toFixed(2)}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                {periodData.bookingCount} booking(s) in period
              </p>
            </div>

            <div className="bg-red-50 border border-red-100 rounded-xl p-5">
              <p className="text-sm text-slate-500">Admin Commission (10%)</p>
              <h3 className="text-2xl font-bold text-red-600 mt-3">
                ₹{periodData.commission.toFixed(2)}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                SpotSync platform fee
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-100 rounded-xl p-5">
              <p className="text-sm text-slate-500">
                Your Total Earnings (90%)
              </p>
              <h3 className="text-2xl font-bold text-blue-600 mt-3">
                ₹{periodData.ownerEarnings.toFixed(2)}
              </h3>
              <p className="text-xs text-slate-500 mt-2">
                Your earnings after commission
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
              <p className="text-sm text-slate-500">Commission Rate</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-3">10%</h3>
              <p className="text-xs text-slate-500 mt-2">
                SpotSync platform commission
              </p>
            </div>
          </div>

          <div className="mt-5 bg-blue-50 border border-blue-100 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <span className="font-semibold">Note:</span> SpotSync receives 10%
              commission from every successful booking. The remaining 90% is
              your parking business revenue.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-8">
          <div className="xl:col-span-2 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Revenue Overview
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Your real parking income chart.
                </p>
              </div>

              <select
                value={chartPeriod}
                onChange={(event) => setChartPeriod(event.target.value)}
                className="border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none bg-white"
              >
                <option value="daily">Last 7 Days</option>
                <option value="monthly">Last 6 Months</option>
                <option value="yearly">Last 5 Years</option>
              </select>
            </div>

            {chartData.length === 0 ? (
              <div className="h-56 flex items-center justify-center border-b border-slate-200 text-sm text-slate-500">
                No data available
              </div>
            ) : (
              <div className="flex items-end justify-between gap-3 h-56 border-b border-slate-200 px-2">
                {chartData.map((item) => {
                  const heightPercent =
                    item.revenue > 0
                      ? Math.max(10, Math.round((item.revenue / maxChartRevenue) * 100))
                      : 4;
                  return (
                    <div
                      key={item.label}
                      className="flex-1 flex flex-col items-center justify-end h-full gap-2"
                    >
                      <span className="text-xs text-slate-500">₹{item.revenue}</span>
                      <div
                        className="w-full max-w-12 bg-blue-500 rounded-t-md transition-all"
                        style={{ height: `${heightPercent}%` }}
                      ></div>
                      <span className="text-xs text-slate-500 truncate max-w-full">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Slot Availability
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Current parking status.
            </p>

            <div className="flex justify-center my-8">
              <div
                className="w-40 h-40 rounded-full flex items-center justify-center"
                style={{
                  background: `conic-gradient(#2563eb ${availablePercent}%, #e2e8f0 ${availablePercent}% 100%)`
                }}
              >
                <div className="w-28 h-28 bg-white rounded-full flex flex-col items-center justify-center">
                  <h3 className="text-3xl font-bold text-slate-900">{availableSlots}</h3>
                  <p className="text-xs text-slate-500">Available</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-blue-600 rounded-full"></span>
                  <span className="text-slate-600">Available</span>
                </div>
                <span className="font-semibold text-slate-800">{availableSlots}</span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 bg-slate-300 rounded-full"></span>
                  <span className="text-slate-600">Occupied / Reserved</span>
                </div>
                <span className="font-semibold text-slate-800">{occupiedSlots}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl mb-8 overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              My Parking Locations
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Overview of your registered parking areas.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50 text-sm text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Parking Location</th>
                  <th className="px-6 py-4 font-medium">Total Slots</th>
                  <th className="px-6 py-4 font-medium">Available</th>
                  <th className="px-6 py-4 font-medium">Price / Hour</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {(!dashboard?.parkings || dashboard.parkings.length === 0) ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-sm text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  dashboard.parkings.map((parking) => (
                    <tr key={parking._id}>
                      <td className="px-6 py-5">
                        <h3 className="text-sm font-semibold text-slate-800">
                          {parking.name}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1">
                          {parking.location}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-700">{parking.totalSlots}</td>

                      <td className="px-6 py-5 text-sm font-semibold text-blue-600">
                        {parking.availableSlots}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-700">₹{parking.pricePerHour}</td>

                      <td className="px-6 py-5">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            parking.approvalStatus === "Pending"
                              ? "bg-orange-50 text-orange-700"
                              : parking.approvalStatus === "Rejected"
                                ? "bg-red-50 text-red-700"
                                : parking.isActive
                                  ? "bg-blue-50 text-blue-700"
                                  : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {parking.approvalStatus === "Pending"
                            ? "Pending Approval"
                            : parking.approvalStatus === "Rejected"
                              ? "Rejected"
                              : parking.isActive
                                ? "Active"
                                : "Inactive"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              Recent Bookings
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Latest customer reservations.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50 text-sm text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Booking ID</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                  <th className="px-6 py-4 font-medium">Amount</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {(!dashboard?.recentBookings || dashboard.recentBookings.length === 0) ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-sm text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  dashboard.recentBookings.map((booking) => (
                    <tr key={booking._id}>
                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold text-slate-800">
                          {booking.user?.username || "Customer"}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          {booking.user?.email || ""}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-sm text-blue-600 font-medium">
                        #{booking.bookingId}
                      </td>

                      <td className="px-6 py-5 text-sm text-slate-600">
                        {new Date(booking.bookingDate).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-5 text-sm font-semibold text-slate-800">
                        ₹{booking.totalAmount}
                      </td>

                      <td className="px-6 py-5">
                        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs">
                          {booking.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Ratings & Feedback for Owner's Parkings */}
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden mt-8">
          <div className="p-5 border-b border-slate-200">
            <h2 className="text-lg font-bold text-slate-900">
              Ratings &amp; Feedback
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Customer reviews for your parking locations.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50 text-sm text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-medium">Customer</th>
                  <th className="px-6 py-4 font-medium">Parking</th>
                  <th className="px-6 py-4 font-medium">Rating</th>
                  <th className="px-6 py-4 font-medium">Feedback</th>
                  <th className="px-6 py-4 font-medium">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {reviews.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  reviews.map((review) => (
                    <tr key={review._id}>
                      <td className="px-6 py-4 font-medium text-slate-800">
                        {review.user?.username || "User"}
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {review.parking?.name || "Parking"}
                      </td>
                      <td className="px-6 py-4 text-amber-500 whitespace-nowrap">
                        {"★".repeat(review.rating)}
                        <span className="text-slate-300">{"★".repeat(5 - review.rating)}</span>
                      </td>
                      <td className="px-6 py-4 text-slate-700">{review.comment}</td>
                      <td className="px-6 py-4 text-slate-500">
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

export default OwnerDashboard;

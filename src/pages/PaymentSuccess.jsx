import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getPaymentStatus } from "../services/allAPI";

const PaymentSuccess = () => {
  const [params] = useSearchParams();
  const [status, setStatus] = useState(null);
  useEffect(() => {
    const bookingId = params.get("bookingId");
    if (bookingId) getPaymentStatus(bookingId).then((response) => setStatus(response.data)).catch(() => setStatus(null));
  }, [params]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-slate-900">Payment Status</h1>
        {status ? (
          <div className="mt-5">
            <p className="text-slate-600">Booking: {status.booking.bookingId}</p>
            <p className="mt-2 font-semibold text-emerald-700">{status.booking.paymentStatus === "Successful" ? "Verified and confirmed" : "Payment verification pending"}</p>
          </div>
        ) : <p className="mt-5 text-slate-500">Loading verified status...</p>}
        <Link to="/my-bookings" className="inline-block mt-6 bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold">View My Bookings</Link>
      </div>
    </div>
  );
};

export default PaymentSuccess;

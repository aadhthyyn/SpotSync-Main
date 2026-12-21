import { Link } from "react-router-dom";

const PaymentCancel = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
    <div className="bg-white border border-slate-200 rounded-2xl p-8 max-w-md w-full text-center">
      <h1 className="text-2xl font-bold text-slate-900">Payment Cancelled</h1>
      <p className="mt-3 text-slate-600">No payment was confirmed. Your temporary slot reservation may expire after 15 minutes.</p>
      <Link to="/find-parking" className="inline-block mt-6 bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold">Return to Parking</Link>
    </div>
  </div>
);

export default PaymentCancel;

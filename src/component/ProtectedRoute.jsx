import { Link, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children, roles }) => {
  const location = useLocation();
  const token = localStorage.getItem("spotSyncToken");
  const storedUser = JSON.parse(localStorage.getItem("spotSyncUser") || "null");

  // Guest user trying to open a login-required page
  if (!token || !storedUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
          <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4">
            🔒
          </div>
          <h2 className="text-xl font-bold text-slate-900">Login Required</h2>
          <p className="text-sm text-slate-500 mt-2">
            Please login to use this feature.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <Link
              to="/login"
              state={{ from: location.pathname + location.search }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold"
            >
              Login
            </Link>
            <Link
              to="/"
              className="border border-slate-200 hover:bg-slate-50 text-slate-700 px-6 py-2.5 rounded-xl text-sm font-semibold"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Logged-in user with the wrong role
  if (roles && !roles.includes(storedUser.role)) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
          <h2 className="text-xl font-bold text-slate-900">Access Denied</h2>
          <p className="text-sm text-slate-500 mt-2">
            You do not have permission to open this page.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl text-sm font-semibold"
          >
            Go to Home
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;

import { Link, useNavigate } from "react-router-dom";

const OwnerSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("spotSyncToken");
    localStorage.removeItem("spotSyncUser");
    navigate("/login");
  };

  return (
    <nav className="bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap justify-between items-center gap-3">
        <Link to="/" className="text-2xl font-bold text-blue-600">
          SpotSync
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/owner/dashboard"
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Dashboard
          </Link>

          <Link
            to="/owner/register-parking"
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Parking Registration
          </Link>

          <Link
            to="/owner/manage-parking"
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Manage Parking
          </Link>

          <Link
            to="/owner/bookings"
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Bookings
          </Link>

          <Link
            to="/profile"
            className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-blue-50 hover:text-blue-600"
          >
            Profile
          </Link>

          <Link
            to="/"
            className="px-4 py-2 rounded-lg text-sm font-medium bg-blue-600 text-white hover:bg-blue-700"
          >
            Home
          </Link>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-200 text-slate-600 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default OwnerSidebar;

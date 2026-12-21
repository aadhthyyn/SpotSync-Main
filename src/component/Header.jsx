import { Link, useLocation, useNavigate } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("spotSyncToken");
  const user = token ? JSON.parse(localStorage.getItem("spotSyncUser") || "null") : null;

  const logout = () => {
    localStorage.removeItem("spotSyncToken");
    localStorage.removeItem("spotSyncUser");
    navigate("/login");
  };

  const navClass = (path) =>
    location.pathname === path ? "text-blue-600 font-semibold" : "hover:text-blue-600";

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-2 rounded-xl text-xl font-bold leading-none">
            P
          </div>
          <span className="text-2xl font-bold text-gray-900">
            Spot<span className="text-blue-600">Sync</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-gray-600 font-medium">
          <Link to="/" className={navClass("/")}>
            Home
          </Link>
          <Link to="/find-parking" className={navClass("/find-parking")}>
            Find Parking
          </Link>
          {user?.role === "user" && (
            <Link to="/my-bookings" className={navClass("/my-bookings")}>
              My Bookings
            </Link>
          )}
          {user?.role === "owner" && (
            <Link to="/owner/dashboard" className={navClass("/owner/dashboard")}>
              Owner Dashboard
            </Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin/dashboard" className={navClass("/admin/dashboard")}>
              Admin Dashboard
            </Link>
          )}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/profile"
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700"
              >
                Profile
              </Link>
              <button
                onClick={logout}
                className="text-gray-700 text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-700 text-sm font-medium px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 text-white px-5 py-2.5 rounded-lg text-sm font-semibold hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Header;

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import OwnerSidebar from "../component/OwnerSidebar";
import AdminNavbar from "../component/AdminNavbar";
import { getProfile } from "../services/allAPI";

const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/api\/?$/, "");

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getProfile()
      .then((response) => setProfile(response.data.user))
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to load profile");
        setProfile(JSON.parse(localStorage.getItem("spotSyncUser") || "null"));
      })
      .finally(() => setLoading(false));
  }, []);

  const role = profile?.role || "user";
  const displayName = profile?.username || "User";
  const displayEmail = profile?.email || "";
  const roleLabel = role === "admin" ? "Admin" : role === "owner" ? "Parking Owner" : "User";

  const renderNavbar = () => {
    if (role === "admin") return <AdminNavbar />;
    if (role === "owner") return <OwnerSidebar />;
    return <Header />;
  };

  return (
    <>
      {renderNavbar()}
      <div className="min-h-screen bg-slate-50 p-6 md:p-10">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800">My Profile</h1>
            <p className="text-slate-500 mt-2">View and manage your profile.</p>
          </div>

          {error && (
            <p className="mb-5 text-sm text-red-600 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
              {error}
            </p>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
            {loading ? (
              <p className="text-slate-500 text-center py-8">Loading profile...</p>
            ) : !profile ? (
              <p className="text-slate-500 text-center py-8">No profile data available.</p>
            ) : (
              <div className="flex flex-col items-center text-center">
                <img
                  src={
                    profile.profileImage
                      ? `${apiOrigin}${profile.profileImage}`
                      : `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=2563eb&color=fff&size=200`
                  }
                  alt="Profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-blue-100"
                />

                <h2 className="text-2xl font-bold text-slate-800 mt-5">
                  {displayName}
                </h2>

                <p className="text-slate-500 mt-1">{displayEmail}</p>

                <span className="mt-4 px-5 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-semibold">
                  {roleLabel}
                </span>

                <div className="w-full max-w-md mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left bg-slate-50 border border-slate-100 rounded-xl p-4">
                  <div>
                    <p className="text-xs text-slate-400">Phone</p>
                    <p className="text-sm font-medium text-slate-700 mt-1">
                      {profile.phone || "Not added"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Address / Place</p>
                    <p className="text-sm font-medium text-slate-700 mt-1">
                      {profile.address || "Not added"}
                    </p>
                  </div>
                </div>

                <Link
                  to="/edit-profile"
                  className="mt-7 bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-sm font-semibold"
                >
                  Edit Profile
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Profile;

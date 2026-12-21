import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Header from "../component/Header";
import OwnerSidebar from "../component/OwnerSidebar";
import AdminNavbar from "../component/AdminNavbar";
import { getProfile, updateProfile } from "../services/allAPI";

const apiOrigin = (import.meta.env.VITE_API_URL || "http://localhost:3000/api").replace(/\/api\/?$/, "");

const EditProfile = () => {
  const storedUser = JSON.parse(localStorage.getItem("spotSyncUser") || "null");

  const [form, setForm] = useState({
    username: "",
    email: "",
    phone: "",
    address: ""
  });
  const [role, setRole] = useState(storedUser?.role || "user");
  const [existingImage, setExistingImage] = useState("");
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getProfile()
      .then((response) => {
        const user = response.data.user;
        setForm({
          username: user.username || "",
          email: user.email || "",
          phone: user.phone || "",
          address: user.address || ""
        });
        setRole(user.role || "user");
        setExistingImage(user.profileImage || "");
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Unable to load profile details");
      })
      .finally(() => setLoading(false));
  }, []);

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    if (!form.username.trim()) {
      setError("Name is required.");
      return;
    }

    const formData = new FormData();
    formData.append("username", form.username.trim());
    formData.append("phone", form.phone.trim());
    formData.append("address", form.address.trim());
    if (photoFile) {
      formData.append("profileImage", photoFile);
    }

    setSaving(true);
    try {
      const response = await updateProfile(formData);
      const updatedUser = response.data.user;
      localStorage.setItem("spotSyncUser", JSON.stringify(updatedUser));
      setExistingImage(updatedUser.profileImage || "");
      setPhotoFile(null);
      setPhotoPreview("");
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile");
    } finally {
      setSaving(false);
    }
  };

  const avatarSrc =
    photoPreview ||
    (existingImage
      ? `${apiOrigin}${existingImage}`
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(form.username || "User")}&background=2563eb&color=fff&size=200`);

  const renderNavbar = () => {
    if (role === "admin") return <AdminNavbar />;
    if (role === "owner") return <OwnerSidebar />;
    return <Header />;
  };

  return (
    <>
      {renderNavbar()}
      <div className="min-h-screen bg-slate-50 p-6 md:p-10">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-slate-800">Edit Profile</h1>
            <p className="text-slate-500 mt-2">
              Update your personal details and profile photo.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8">
            {loading ? (
              <p className="text-slate-500 text-center py-8">Loading profile...</p>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="text-sm text-red-700 bg-red-50 border border-red-200 px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}
                {message && (
                  <div className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl">
                    {message}
                  </div>
                )}

                {/* Profile Photo */}
                <div className="flex flex-col sm:flex-row items-center gap-5 pb-4 border-b border-slate-100">
                  <img
                    src={avatarSrc}
                    alt="Profile preview"
                    className="w-24 h-24 rounded-full object-cover border-4 border-blue-100"
                  />
                  <div className="text-center sm:text-left">
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Profile Photo (optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="text-sm text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.username}
                    onChange={(event) => setForm({ ...form, username: event.target.value })}
                    placeholder="Enter your name"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Email (read-only)
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    readOnly
                    disabled
                    className="w-full border border-slate-200 bg-slate-100 text-slate-500 rounded-xl px-4 py-3 text-sm cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Phone
                  </label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(event) => setForm({ ...form, phone: event.target.value })}
                    placeholder="Enter your phone number"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Address / Place
                  </label>
                  <textarea
                    rows="3"
                    value={form.address}
                    onChange={(event) => setForm({ ...form, address: event.target.value })}
                    placeholder="Enter your address or city"
                    className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex flex-wrap gap-3 pt-3">
                  <button
                    type="submit"
                    disabled={saving}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-7 py-3 rounded-xl text-sm font-semibold disabled:opacity-60"
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                  <Link
                    to="/profile"
                    className="border border-slate-200 hover:bg-slate-50 text-slate-700 px-7 py-3 rounded-xl text-sm font-semibold"
                  >
                    Cancel
                  </Link>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default EditProfile;

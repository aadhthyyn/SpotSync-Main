import { useEffect, useState } from "react";
import AdminNavbar from "../../component/AdminNavbar";
import { getAdminUsers, updateAdminUserStatus, deleteAdminUser } from "../../services/allAPI";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");

  const loadUsers = () => {
    setLoading(true);
    setError("");
    getAdminUsers()
      .then((response) => setUsers(response.data.users || []))
      .catch((err) => {
        setUsers([]);
        setError(err.response?.data?.message || "Unable to load users");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const toggleStatus = async (user) => {
    setMessage("");
    setError("");
    const nextStatus = user.status === "Blocked" ? "Active" : "Blocked";
    try {
      await updateAdminUserStatus(user._id, nextStatus);
      setUsers((items) =>
        items.map((item) =>
          item._id === user._id ? { ...item, status: nextStatus } : item
        )
      );
      setMessage(`${user.username} is now ${nextStatus}.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update user status");
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete user "${user.username}"?`)) return;
    setMessage("");
    setError("");
    try {
      await deleteAdminUser(user._id);
      setUsers((items) => items.filter((item) => item._id !== user._id));
      setMessage(`${user.username} deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete user");
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      !search.trim() ||
      user.username?.toLowerCase().includes(search.toLowerCase()) ||
      user.email?.toLowerCase().includes(search.toLowerCase());
    const matchesRole = !roleFilter || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const ownerCount = users.filter((item) => item.role === "owner").length;
  const blockedCount = users.filter((item) => item.status === "Blocked").length;

  return (
    <>
      <AdminNavbar />
      <div className="min-h-screen bg-slate-50 p-6 md:p-10">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">Manage Users</h1>
          <p className="text-slate-500 mt-2">
            View and manage all registered users and parking owners.
          </p>
        </div>

        {error && <p className="mb-5 text-sm text-red-600">{error}</p>}
        {message && (
          <p className="mb-5 text-sm text-blue-700 bg-blue-50 border border-blue-100 px-4 py-3 rounded-lg">
            {message}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Total Users</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-3">{users.length}</h2>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Parking Owners</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-3">{ownerCount}</h2>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">Blocked Users</p>
            <h2 className="text-3xl font-bold text-red-600 mt-3">{blockedCount}</h2>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
            <div>
              <h2 className="text-xl font-bold text-slate-800">All Users</h2>
              <p className="text-sm text-slate-500 mt-1">
                Registered users and parking owners
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search users..."
                className="border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500"
              />

              <select
                value={roleFilter}
                onChange={(event) => setRoleFilter(event.target.value)}
                className="border border-slate-300 rounded-lg px-4 py-2 text-sm outline-none focus:border-blue-500 bg-white"
              >
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="owner">Owner</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-500">
                  <th className="py-4 px-3">User</th>
                  <th className="py-4 px-3">Email</th>
                  <th className="py-4 px-3">Phone</th>
                  <th className="py-4 px-3">Role</th>
                  <th className="py-4 px-3">Joined Date</th>
                  <th className="py-4 px-3">Status</th>
                  <th className="py-4 px-3">Action</th>
                </tr>
              </thead>

              <tbody className="text-sm">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-500">
                      Loading users...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-8 text-center text-slate-500">
                      No data available
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr key={user._id} className="border-b border-slate-100">
                      <td className="py-4 px-3 font-medium text-slate-800">
                        {user.username}
                      </td>
                      <td className="py-4 px-3 text-slate-600">{user.email}</td>
                      <td className="py-4 px-3 text-slate-600">{user.phone || "—"}</td>
                      <td className="py-4 px-3 text-slate-600 capitalize">{user.role}</td>
                      <td className="py-4 px-3 text-slate-600">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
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
                      <td className="py-4 px-3">
                        {user.role === "admin" ? (
                          <span className="text-xs text-slate-400">Protected</span>
                        ) : (
                          <div className="flex gap-3">
                            <button
                              onClick={() => toggleStatus(user)}
                              className={
                                user.status === "Blocked"
                                  ? "text-blue-600 hover:text-blue-800 font-medium"
                                  : "text-red-600 hover:text-red-800 font-medium"
                              }
                            >
                              {user.status === "Blocked" ? "Unblock" : "Block"}
                            </button>
                            <button
                              onClick={() => handleDelete(user)}
                              className="text-slate-500 hover:text-red-700 font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        )}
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

export default ManageUsers;

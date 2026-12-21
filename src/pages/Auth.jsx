import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { loginUser } from "../services/allAPI";

const Auth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await loginUser({ email, password });
      const user = response.data.user;
      localStorage.setItem("spotSyncToken", response.data.token);
      localStorage.setItem("spotSyncUser", JSON.stringify(user));

      // Send user back to the page they wanted if it matches their role
      const from = location.state?.from;
      const canReturn =
        from &&
        from !== "/login" &&
        from !== "/register" &&
        !(from.startsWith("/admin") && user.role !== "admin") &&
        !(from.startsWith("/owner") && user.role !== "owner") &&
        !(from.startsWith("/my-bookings") && user.role !== "user");

      if (canReturn) {
        navigate(from, { replace: true });
      } else if (user.role === "owner") {
        navigate("/owner/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/profile");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-10">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8"
      >
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl font-bold text-white">P</span>
          </div>

          <h1 className="text-2xl font-bold text-slate-900">SpotSync</h1>

          <p className="text-sm text-slate-500 mt-1">
            Smart Parking Made Simple
          </p>
        </div>

        <div className="mb-7">
          <h2 className="text-2xl font-bold text-slate-900">Welcome Back!</h2>

          <p className="text-sm text-slate-500 mt-2">
            Login to your account and find your perfect parking spot.
          </p>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Email Address
          </label>

          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Enter your email"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
          />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none focus:border-blue-500"
          />
        </div>

        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 border-t border-slate-200"></div>
          <span className="text-sm text-slate-400">or</span>
          <div className="flex-1 border-t border-slate-200"></div>
        </div>

        <p className="text-center text-sm text-slate-500">
          Don&apos;t have an account?
          <Link to="/register" className="text-blue-600 font-semibold ml-2">
            Create Account
          </Link>
        </p>

        <p className="text-center text-xs text-slate-400 mt-8">
          © 2026 SpotSync. All rights reserved.
        </p>
      </form>
    </div>
  );
};

export default Auth;

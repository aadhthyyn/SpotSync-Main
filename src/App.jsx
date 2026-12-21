import { Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./pages/Home";
import FindParking from "./pages/FindParking";
import MyBookings from "./pages/MyBooking";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import ParkingDetails from "./pages/ParkingDetails";
import AIAssistant from "./pages/AIAssistant";
import Profile from "./pages/Profile";
import EditProfile from "./pages/EditProfile";
import ManageParking from "./pages/owner/ManageParking";
import ParkingRegistration from "./pages/owner/ParkingRegistration";
import OwnerBookings from "./pages/owner/OwnerBookings";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageUsers from "./pages/admin/ManageUsers";
import Auth from "./pages/Auth";
import Register from "./pages/Register";
import PaymentSuccess from "./pages/PaymentSuccess";
import PaymentCancel from "./pages/PaymentCancel";
import ProtectedRoute from "./component/ProtectedRoute";

function App() {
  return (
    <>
      <Routes>
        {/* Public guest routes */}
        <Route path="/" element={<Home />} />
        <Route path="/find-parking" element={<FindParking />} />
        <Route path="/parking/:id" element={<ParkingDetails />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Register />} />
        <Route path="/payment-success" element={<PaymentSuccess />} />
        <Route path="/payment-cancel" element={<PaymentCancel />} />

        {/* Logged-in routes (any role) */}
        <Route path="/ai-assistant" element={<ProtectedRoute><AIAssistant /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/edit-profile" element={<ProtectedRoute><EditProfile /></ProtectedRoute>} />

        {/* User-only routes */}
        <Route path="/my-bookings" element={<ProtectedRoute roles={["user"]}><MyBookings /></ProtectedRoute>} />

        {/* Owner-only routes */}
        <Route path="/owner/dashboard" element={<ProtectedRoute roles={["owner"]}><OwnerDashboard /></ProtectedRoute>} />
        <Route path="/owner/register-parking" element={<ProtectedRoute roles={["owner"]}><ParkingRegistration /></ProtectedRoute>} />
        <Route path="/owner/manage-parking" element={<ProtectedRoute roles={["owner"]}><ManageParking /></ProtectedRoute>} />
        <Route path="/owner/bookings" element={<ProtectedRoute roles={["owner"]}><OwnerBookings /></ProtectedRoute>} />

        {/* Admin-only routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/manage-users" element={<ProtectedRoute roles={["admin"]}><ManageUsers /></ProtectedRoute>} />
      </Routes>
    </>
  );
}

export default App;

import api from "./axiosConfig";

export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser = (data) => api.post("/auth/login", data);
export const getProfile = () => api.get("/profile");
export const updateProfile = (data) => api.put("/profile", data);

export const getParkings = (params = {}) => api.get("/parkings", { params });
export const getParkingById = (id) => api.get(`/parkings/${id}`);
export const getSlotAvailability = (id, params = {}) => api.get(`/parkings/${id}/availability`, { params });
export const createParking = (data) => api.post("/parkings", data);
export const updateParking = (id, data) => api.put(`/parkings/${id}`, data);
export const deleteParking = (id) => api.delete(`/parkings/${id}`);
export const getOwnerParkings = () => api.get("/owner/parkings");

export const createBooking = (data) => api.post("/bookings", data);
export const getMyBookings = () => api.get("/bookings/my");
export const cancelBooking = (id) => api.put(`/bookings/${id}/cancel`);
export const getOwnerBookings = () => api.get("/owner/bookings");
export const updateBookingStatus = (id, status) => api.put(`/bookings/${id}/status`, { status });
export const getOwnerDashboard = () => api.get("/owner/dashboard");

export const createReview = (data) => api.post("/reviews", data);
export const updateReview = (id, data) => api.put(`/reviews/${id}`, data);
export const deleteReview = (id) => api.delete(`/reviews/${id}`);
export const getOwnerReviews = () => api.get("/owner/reviews");
export const getAdminReviews = () => api.get("/admin/reviews");
export const getAIRecommendations = (data) => api.post("/ai/recommend", data);
export const getAdminDashboard = () => api.get("/admin/dashboard");
export const getAdminUsers = (params = {}) => api.get("/admin/users", { params });
export const updateAdminUserStatus = (id, status) => api.put(`/admin/users/${id}/status`, { status });
export const deleteAdminUser = (id) => api.delete(`/admin/users/${id}`);
export const updateAdminParkingApproval = (id, status) => api.put(`/admin/parkings/${id}/approval`, { status });
export const createCheckoutSession = (bookingId) => api.post("/payments/create-checkout-session", { bookingId });
export const getPaymentStatus = (bookingId) => api.get(`/payments/status/${bookingId}`);
export const chatWithAI = (message) => api.post("/ai/chat", { message });

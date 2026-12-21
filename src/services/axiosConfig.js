import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://spotsync-be.onrender.com/",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("spotSyncToken");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;

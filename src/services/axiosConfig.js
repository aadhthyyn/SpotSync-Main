import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim().replace(/\/+$/, "");
export const apiOrigin = configuredApiUrl?.replace(/\/api$/i, "") || "";

const api = axios.create({
  baseURL: apiOrigin ? `${apiOrigin}/api` : undefined,
});

api.interceptors.request.use(
  (config) => {
    if (!apiOrigin) {
      return Promise.reject(new Error("VITE_API_URL must be configured with the backend origin."));
    }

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

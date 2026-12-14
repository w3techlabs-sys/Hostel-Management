import axios from "axios";

const API = axios.create({
  // Set VITE_API_URL in client/.env to override.
  // Default "/api" is proxied to the local Node server (see vite.config.js).
  baseURL: import.meta.env.VITE_API_URL || "/api",

  headers: {
    "Content-Type": "application/json",
  },
});

// =====================================================
// ATTACH JWT TOKEN TO EVERY REQUEST
// =====================================================

API.interceptors.request.use(
  (req) => {
    const token = localStorage.getItem("token");

    if (token) {
      req.headers.Authorization = `Bearer ${token}`;
    }

    return req;
  },
  (error) => Promise.reject(error),
);

// =====================================================
// HANDLE AUTHENTICATION ERRORS
// =====================================================

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.href = "/";
    }

    return Promise.reject(error);
  },
);

export default API;

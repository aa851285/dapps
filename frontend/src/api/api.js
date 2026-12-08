
import axios from "axios";

// LastLink central API instance
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
      ? "/api"
      : "/backend/api"),

  timeout: 20000,

  withCredentials: true,

  headers: {
    Accept: "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Do not manually set Content-Type for FormData.
    // The browser will generate the multipart boundary.
    if (
      config.data &&
      !(config.data instanceof FormData) &&
      !config.headers["Content-Type"]
    ) {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.response?.status === 401) {
      // Do not force navigation here.
      // AuthContext and ProtectedRoute handle sessions.
      console.warn("LastLink: Session not authenticated.");
    }

    return Promise.reject(error);
  }
);

// Authentication endpoints
export const authAPI = {
  register: (data) => api.post("/auth/register", data),

  login: (data) => api.post("/auth/login", data),

  logout: () => api.post("/auth/logout"),

  me: () => api.get("/auth/me"),
};

// Member profile endpoints
export const profileAPI = {
  getMe: () => api.get("/profile/me"),

  updateMe: (data) =>
    api.patch("/profile/me", data),

  complete: () =>
    api.post("/profile/complete"),
};

// Photo endpoints
export const photoAPI = {
  getMe: () => api.get("/photos/me"),

  upload: (file) => {
    const formData = new FormData();
    formData.append("photo", file);

    return api.post("/photos/upload", formData);
  },

  setPrimary: (photoId) =>
    api.patch(`/photos/${photoId}/primary`),

  delete: (photoId) =>
    api.delete(`/photos/${photoId}`),
};

export default api;

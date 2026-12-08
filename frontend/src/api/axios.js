
import axios from "axios";

// ==========================================
// LASTLINK CENTRAL API CLIENT
// ==========================================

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

// ==========================================
// REQUEST INTERCEPTOR
// ==========================================

api.interceptors.request.use(
  (config) => {
    // FormData must use a browser-generated
    // multipart boundary.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    } else if (
      config.data &&
      !config.headers["Content-Type"]
    ) {
      config.headers["Content-Type"] =
        "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// ==========================================
// RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      console.warn(
        "LastLink: Authentication required or session expired."
      );
    }

    return Promise.reject(error);
  }
);

// ==========================================
// AUTHENTICATION API
// ==========================================

export const authAPI = {
  register: (data) =>
    api.post("/auth/register", data),

  login: (data) =>
    api.post("/auth/login", data),

  logout: () =>
    api.post("/auth/logout"),

  me: () =>
    api.get("/auth/me"),
};

// ==========================================
// PROFILE API
// ==========================================

export const profileAPI = {
  getMe: () =>
    api.get("/profile/me"),

  updateMe: (data) =>
    api.patch("/profile/me", data),

  complete: () =>
    api.post("/profile/complete"),
};

// ==========================================
// PROFILE PHOTO API
// ==========================================

export const photoAPI = {
  getMe: () =>
    api.get("/photos/me"),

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

// ==========================================
// DISCOVER & MATCHING API
// ==========================================

export const discoverAPI = {
  getMembers: () =>
    api.get("/discover"),


getLikeQuota: () =>
  api.get("/discover/like-quota"),

getLikesReceived: () =>
  api.get("/discover/likes-received"),


  like: (userId) =>
    api.post(`/discover/${userId}/like`),

  pass: (userId) =>
    api.post(`/discover/${userId}/pass`),

  getMatches: () =>
    api.get("/discover/matches"),
};

// ==========================================
// REAL-TIME MESSAGING API
// ==========================================

export const messageAPI = {


getAllowance: () =>
  api.get("/messages/allowance"),



  getConversations: () =>
    api.get("/messages/conversations"),

  getMessages: (matchId, before = null) =>
    api.get(`/messages/${matchId}`, {
      params: before ? { before } : {},
    }),

  send: (matchId, body) =>
    api.post(`/messages/${matchId}`, { body }),

  markRead: (matchId) =>
    api.patch(`/messages/${matchId}/read`),
};




export const subscriptionAPI = {
  getPlans: () =>
    api.get("/subscription/plans"),

  getMe: () =>
    api.get("/subscription/me"),

  startTrial: () =>
    api.post("/subscription/trial/start"),
};




export const billingAPI = {
  getConfig: () => api.get("/billing/config"),

  getMe: () => api.get("/billing/me"),

  checkout: (planCode) => api.post("/billing/checkout", { planCode }),

  portal: () => api.post("/billing/portal"),

  refresh: () => api.post("/billing/refresh"),
};


// ==========================================
// DEFAULT EXPORT
// ==========================================

export default api;

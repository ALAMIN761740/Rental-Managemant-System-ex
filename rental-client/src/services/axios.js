import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true, // send the login cookie
  timeout: 60000, // free hosting servers can be slow to wake up
});

// Every failed request becomes one simple error shape: { message, status, errors }.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === "ERR_CANCELED") return Promise.reject(error);

    const status = error.response?.status;
    const data = error.response?.data;
    const url = error.config?.url || "";
    if (status === 401 && !url.startsWith("/auth/")) {
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject({
      status,
      errors: data?.errors || {},
      message: data?.message || "Cannot reach the server. Check your connection and try again.",
    });
  }
);

export default api;

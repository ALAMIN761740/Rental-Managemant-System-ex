import api from "./axios.js";

const userFrom = (response) => response.data.data;

export const register = (values) => api.post("/auth/register", values).then(userFrom);
export const login = (values) => api.post("/auth/login", values).then(userFrom);
export const logout = () => api.post("/auth/logout");
export const getCurrentUser = () => api.get("/auth/me").then(userFrom);
export const updateProfile = (values) => api.patch("/auth/profile", values).then(userFrom);

import api from "./axios.js";

const page = (response) => ({ items: response.data.data, meta: response.data.meta });
const one = (response) => response.data.data;

export const getListings = (params, signal) => api.get("/listings", { params, signal }).then(page);
export const getMyListings = (params, signal) => api.get("/listings/my", { params, signal }).then(page);
export const getListing = (id, signal) => api.get(`/listings/${encodeURIComponent(id)}`, { signal }).then(one);
export const createListing = (values) => api.post("/listings", values).then(one);
export const updateListing = (id, values) => api.patch(`/listings/${id}`, values).then(one);
export const deleteListing = (id) => api.delete(`/listings/${id}`);

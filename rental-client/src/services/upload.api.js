import api from "./axios.js";

export const uploadImage = (file, onProgress) => {
  const form = new FormData();
  form.append("image", file);
  return api
    .post("/upload", form, {
      onUploadProgress: (event) => event.total && onProgress?.(event.loaded / event.total),
    })
    .then((response) => response.data.data);
};

export const deleteImage = (publicId) => api.delete("/upload", { data: { publicId } });

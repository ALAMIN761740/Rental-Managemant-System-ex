import { deleteImage, uploadImage } from "../../services/upload.api.js";

// Removes images that were uploaded but never saved anywhere.
export const discardUploads = (photos) => Promise.allSettled(photos.map((photo) => deleteImage(photo.publicId)));

// Uploads the new files one by one and reports overall progress (0 to 100).
export const uploadAll = async (items, onProgress) => {
  const total = items.filter((item) => item.file).length;
  const photos = [];
  const uploaded = [];

  try {
    for (const item of items) {
      if (!item.file) {
        photos.push({ url: item.url, publicId: item.publicId });
        continue;
      }
      const done = uploaded.length;
      const photo = await uploadImage(item.file, (part) => onProgress(Math.round(((done + part) / total) * 100)));
      uploaded.push(photo);
      photos.push(photo);
    }
  } catch (error) {
    await discardUploads(uploaded);
    throw error;
  }
  return { photos, uploaded };
};

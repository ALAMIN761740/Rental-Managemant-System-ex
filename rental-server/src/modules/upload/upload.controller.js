import asyncHandler from "../../utils/asyncHandler.js";
import AppError from "../../utils/AppError.js";
import * as uploadService from "./upload.service.js";

export const uploadImage = asyncHandler(async (req, res) => {
    if (!req.file) throw new AppError("Please choose an image to upload", 400);
    const photo = await uploadService.uploadImage(req.user._id, req.file);
    res.status(201).json({ success: true, message: "Image uploaded successfully", data: photo });
});

export const removeImage = asyncHandler(async (req, res) => {
    await uploadService.removeOwnUpload(req.user._id, req.body?.publicId);
    res.json({ success: true, message: "Image removed", data: null });
});

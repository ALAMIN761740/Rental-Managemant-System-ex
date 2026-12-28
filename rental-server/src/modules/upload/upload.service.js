import cloudinary from "../../config/cloudinary.js";
import env, { hasCloudinary } from "../../config/env.js";
import AppError from "../../utils/AppError.js";
import Listing from "../listings/listing.model.js";
import User from "../auth/user.model.js";

// Every user uploads into a personal folder. This proves who owns an image.
const userFolder = (userId) => `rentspace/${userId}`;

const isOwnAsset = (userId, { url, publicId } = {}) => {
    if (typeof url !== "string" || typeof publicId !== "string") return false;
    const name = publicId.slice(userFolder(userId).length + 1);
    return (
        publicId.startsWith(`${userFolder(userId)}/`) &&
        /^[\w-]+$/.test(name) &&
        url.startsWith(`https://res.cloudinary.com/${env.cloudinary.cloudName}/image/upload/`) &&
        url.includes(`/${publicId}.`)
    );
};

export const assertOwnPhotos = (userId, photos = []) => {
    if (!photos.every((photo) => isOwnAsset(userId, photo))) {
        throw new AppError("Only images uploaded from your own account can be used", 400);
    }
};

export const uploadImage = (userId, file) => {
    if (!hasCloudinary) throw new AppError("Image upload is not configured on the server", 503);

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: userFolder(userId),
                resource_type: "image",
                transformation: [{ width: 1600, height: 1600, crop: "limit" }],
            },
            (error, result) => {
                if (error) {
                    console.error("Cloudinary upload failed:", error.message);
                    return reject(new AppError("Image upload failed. Please try again.", 502));
                }
                resolve({ url: result.secure_url, publicId: result.public_id });
            }
        );
        stream.end(file.buffer);
    });
};

// Deletes images from Cloudinary unless a listing or profile still uses them.
export const deleteUnusedAssets = async (publicIds = []) => {
    for (const publicId of publicIds) {
        const used =
            (await Listing.exists({ "photos.publicId": publicId })) ||
            (await User.exists({ "avatar.publicId": publicId }));
        if (used || !hasCloudinary) continue;
        try {
            await cloudinary.uploader.destroy(publicId);
        } catch (error) {
            // The database change already succeeded, so only record the problem.
            console.error("Cloudinary delete failed:", error.message);
        }
    }
};

export const removeOwnUpload = async (userId, publicId) => {
    if (typeof publicId !== "string" || !publicId.startsWith(`${userFolder(userId)}/`)) {
        throw new AppError("You are not allowed to delete this image", 403);
    }
    await deleteUnusedAssets([publicId]);
};

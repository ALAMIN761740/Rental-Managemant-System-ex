import multer from "multer";
import AppError from "../utils/AppError.js";

export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// The first bytes of a file show its real type, even if the name or MIME type lies.
const isRealImage = (buffer) => {
    const hex = buffer.subarray(0, 12).toString("hex");
    const isJpeg = hex.startsWith("ffd8ff");
    const isPng = hex.startsWith("89504e470d0a1a0a");
    const isWebp = hex.startsWith("52494646") && hex.slice(16) === "57454250";
    return isJpeg || isPng || isWebp;
};

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_IMAGE_BYTES, files: 1, fields: 0 },
    fileFilter: (_req, file, done) => {
        const allowed = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
        done(allowed ? null : new AppError("Only JPG, PNG or WebP images are allowed", 400), allowed);
    },
});

export const uploadSingleImage = [
    upload.single("image"),
    (req, _res, next) => {
        if (req.file && !isRealImage(req.file.buffer)) {
            return next(new AppError("This file is not a valid image", 400));
        }
        next();
    },
];

import { Router } from "express";
import * as uploadController from "./upload.controller.js";
import { protect } from "../../middlewares/auth.middleware.js";
import { uploadSingleImage } from "../../middlewares/upload.middleware.js";

const router = Router();

router.post("/", protect, uploadSingleImage, uploadController.uploadImage);
router.delete("/", protect, uploadController.removeImage);

export default router;

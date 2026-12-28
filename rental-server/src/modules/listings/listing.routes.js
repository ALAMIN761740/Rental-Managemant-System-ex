import { Router } from "express";
import * as listingController from "./listing.controller.js";
import { protect, optionalAuth } from "../../middlewares/auth.middleware.js";

const router = Router();

router.get("/", listingController.getListings);
router.post("/", protect, listingController.createListing);

// "/my" must be written before "/:id", otherwise "my" would be read as an id.
router.get("/my", protect, listingController.getMyListings);

router.get("/:id", optionalAuth, listingController.getListing);
router.patch("/:id", protect, listingController.updateListing);
router.delete("/:id", protect, listingController.deleteListing);

export default router;

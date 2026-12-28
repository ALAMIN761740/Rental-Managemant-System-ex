import asyncHandler from "../../utils/asyncHandler.js";
import AppError from "../../utils/AppError.js";
import pick from "../../utils/pick.js";
import * as listingService from "./listing.service.js";

// "owner" and "views" are not here, so a client can never set them.
const LISTING_FIELDS = [
    "title", "description", "category", "price", "rentUnit", "serviceCharge", "utilityCharge",
    "location", "capacity", "bedrooms", "bathrooms", "size", "amenities", "houseRules",
    "photos", "contactPhone", "status",
];

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

const readListingBody = (body) => {
    const data = pick(body, LISTING_FIELDS);

    if (data.location !== undefined) {
        if (!isObject(data.location)) throw new AppError("Location must be an object", 400);
        data.location = pick(data.location, ["district", "area", "address"]);
    }
    if (data.photos !== undefined && !(Array.isArray(data.photos) && data.photos.every(isObject))) {
        throw new AppError("Photos must be a list of uploaded images", 400);
    }
    if (data.amenities !== undefined && !Array.isArray(data.amenities)) {
        throw new AppError("Amenities must be a list", 400);
    }
    return data;
};

export const createListing = asyncHandler(async (req, res) => {
    const data = readListingBody(req.body);
    const listing = await listingService.createListing(req.user._id, { ...data, photos: data.photos || [] });
    res.status(201).json({ success: true, message: "Listing created successfully", data: listing });
});

export const getListings = asyncHandler(async (req, res) => {
    const { items, meta } = await listingService.getPublicListings(req.query);
    res.json({ success: true, message: "Listings retrieved successfully", data: items, meta });
});

export const getMyListings = asyncHandler(async (req, res) => {
    const { items, meta } = await listingService.getMyListings(req.user._id, req.query);
    res.json({ success: true, message: "Your listings retrieved successfully", data: items, meta });
});

export const getListing = asyncHandler(async (req, res) => {
    const listing = await listingService.getListingById(req.params.id, req.user);
    res.json({ success: true, message: "Listing retrieved successfully", data: listing });
});

export const updateListing = asyncHandler(async (req, res) => {
    const listing = await listingService.updateListing(req.params.id, req.user._id, readListingBody(req.body));
    res.json({ success: true, message: "Listing updated successfully", data: listing });
});

export const deleteListing = asyncHandler(async (req, res) => {
    await listingService.deleteListing(req.params.id, req.user._id);
    res.json({ success: true, message: "Listing deleted successfully", data: null });
});

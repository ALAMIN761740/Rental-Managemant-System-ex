import mongoose from "mongoose";
import { PHONE_PATTERN } from "../auth/user.model.js";

export const CATEGORIES = [
    "bachelor-room",
    "sublet",
    "shared-room",
    "family-apartment",
    "hostel",
    "office-space",
    "studio-apartment",
    "other",
];
export const STATUSES = ["draft", "available", "booked", "rented", "unavailable"];
// "draft" and "unavailable" listings are visible only to their owner.
export const PUBLIC_STATUSES = ["available", "booked", "rented"];
export const RENT_UNITS = ["month", "day", "hour"];

const wholeNumber = [Number.isInteger, "{PATH} must be a whole number"];
const count = (min, max) => ({ type: Number, min, max, default: min, validate: wholeNumber });
const money = { type: Number, min: 0, max: 10000000, default: 0 };

const text = (label, min, max) => ({
    type: String,
    required: [true, `${label} is required`],
    trim: true,
    minLength: [min, `${label} must be at least ${min} characters`],
    maxLength: [max, `${label} cannot exceed ${max} characters`],
});

const listingSchema = new mongoose.Schema(
    {
        owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
        title: text("Title", 5, 120),
        description: text("Description", 20, 3000),
        category: {
            type: String,
            required: [true, "Category is required"],
            enum: { values: CATEGORIES, message: "Invalid category" },
        },
        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [1, "Price must be greater than 0"],
            max: [10000000, "Price is too high"],
        },
        rentUnit: { type: String, enum: RENT_UNITS, default: "month" },
        serviceCharge: money,
        utilityCharge: money,
        location: {
            district: text("District", 2, 50),
            area: text("Area", 2, 80),
            address: { type: String, trim: true, default: "", maxLength: [200, "Address is too long"] },
        },
        capacity: count(1, 500),
        bedrooms: count(0, 50),
        bathrooms: count(0, 50),
        size: { type: Number, min: 0, max: 100000, default: 0 }, // square feet
        amenities: {
            type: [{ type: String, trim: true, maxLength: 40 }],
            validate: [(list) => list.length <= 20, "You can add up to 20 amenities"],
        },
        houseRules: { type: String, trim: true, default: "", maxLength: [1000, "House rules are too long"] },
        photos: {
            type: [
                {
                    _id: false,
                    url: { type: String, required: true },
                    publicId: { type: String, required: true },
                },
            ],
            validate: [
                {
                    validator: (list) => list.length <= 6,
                    message: "You can upload up to 6 photos",
                },
                {
                    validator: function (list) {
                        return this.status === "draft" || list.length > 0;
                    },
                    message: "Add at least one photo to publish a listing",
                },
            ],
        },
        contactPhone: {
            type: String,
            required: [true, "Contact phone is required"],
            trim: true,
            match: [PHONE_PATTERN, "Enter a valid Bangladeshi mobile number"],
        },
        status: {
            type: String,
            enum: { values: STATUSES, message: "Invalid status" },
            default: "available",
        },
        views: { type: Number, default: 0 },
    },
    { timestamps: true }
);

// Indexes for the most common searches.
listingSchema.index({ status: 1, createdAt: -1 });
listingSchema.index({ "location.district": 1, "location.area": 1, category: 1, status: 1 });
listingSchema.index({ price: 1 });

export default mongoose.model("Listing", listingSchema);

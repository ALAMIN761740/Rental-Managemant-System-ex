import AppError from "./AppError.js";
import { CATEGORIES, PUBLIC_STATUSES } from "../modules/listings/listing.model.js";

const SORTS = {
    newest: { createdAt: -1, _id: -1 },
    oldest: { createdAt: 1, _id: 1 },
    price_asc: { price: 1, _id: 1 },
    price_desc: { price: -1, _id: -1 },
};

// Only plain strings are accepted, so arrays or objects can never reach MongoDB.
const text = (value) => (typeof value === "string" ? value.trim().slice(0, 100) : "");

// Treat user input as normal text inside a regular expression.
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const readNumber = (value, name) => {
    if (text(value) === "") return undefined;
    const number = Number(value);
    if (!Number.isFinite(number) || number < 0) {
        throw new AppError(`${name} must be a positive number`, 400);
    }
    return number;
};

export const buildPagination = (query) => {
    const page = Math.min(Math.max(parseInt(query.page, 10) || 1, 1), 10000);
    const limit = Math.min(Math.max(parseInt(query.limit, 10) || 9, 1), 50);
    return { page, limit, skip: (page - 1) * limit };
};

export const buildSort = (query) =>
    Object.hasOwn(SORTS, text(query.sort)) ? SORTS[text(query.sort)] : SORTS.newest;

// Builds the MongoDB filter for the public listing page.
export const buildListingFilter = (query) => {
    const filter = { status: { $in: PUBLIC_STATUSES } };

    const status = text(query.status);
    if (status) {
        if (!PUBLIC_STATUSES.includes(status)) throw new AppError("Invalid status filter", 400);
        filter.status = status;
    }

    const category = text(query.category);
    if (category) {
        if (!CATEGORIES.includes(category)) throw new AppError("Invalid category filter", 400);
        filter.category = category;
    }

    const district = text(query.district);
    if (district) filter["location.district"] = new RegExp(`^${escapeRegex(district)}$`, "i");

    const area = text(query.area);
    if (area) filter["location.area"] = new RegExp(escapeRegex(area), "i");

    const minPrice = readNumber(query.minPrice, "Minimum price");
    const maxPrice = readNumber(query.maxPrice, "Maximum price");
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
        throw new AppError("Minimum price cannot be greater than maximum price", 400);
    }
    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {
            ...(minPrice !== undefined && { $gte: minPrice }),
            ...(maxPrice !== undefined && { $lte: maxPrice }),
        };
    }

    const keyword = text(query.keyword);
    if (keyword) {
        const pattern = new RegExp(escapeRegex(keyword), "i");
        filter.$or = [
            { title: pattern },
            { description: pattern },
            { "location.district": pattern },
            { "location.area": pattern },
            { "location.address": pattern },
        ];
    }

    return filter;
};

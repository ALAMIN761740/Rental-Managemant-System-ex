import Listing, { PUBLIC_STATUSES, STATUSES } from "./listing.model.js";
import AppError from "../../utils/AppError.js";
import { assertOwnPhotos, deleteUnusedAssets } from "../upload/upload.service.js";
import { buildListingFilter, buildPagination, buildSort } from "../../utils/queryBuilder.js";

// Only these public owner fields are returned. Never email, password or role.
const OWNER_FIELDS = "fullName avatar profession institutionOrCompany verified createdAt";

const findPage = async (filter, query) => {
    const { page, limit, skip } = buildPagination(query);
    const [items, total] = await Promise.all([
        Listing.find(filter)
            .sort(buildSort(query))
            .skip(skip)
            .limit(limit)
            .populate("owner", OWNER_FIELDS),
        Listing.countDocuments(filter),
    ]);
    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

export const getPublicListings = (query) => findPage(buildListingFilter(query), query);

export const getMyListings = async (userId, query) => {
    const filter = { owner: userId };
    if (STATUSES.includes(query.status)) filter.status = query.status;

    const [page, groups] = await Promise.all([
        findPage(filter, query),
        Listing.aggregate([{ $match: { owner: userId } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    // Real numbers for the dashboard cards.
    const stats = Object.fromEntries(STATUSES.map((status) => [status, 0]));
    for (const group of groups) stats[group._id] = group.count;
    stats.total = groups.reduce((sum, group) => sum + group.count, 0);

    return { items: page.items, meta: { ...page.meta, stats } };
};

export const getListingById = async (id, viewer) => {
    const listing = await Listing.findById(id).populate("owner", OWNER_FIELDS);
    const isOwner = Boolean(viewer && listing?.owner?._id.equals(viewer._id));

    if (!listing || (!isOwner && !PUBLIC_STATUSES.includes(listing.status))) {
        throw new AppError("Listing not found", 404);
    }
    if (!isOwner) {
        await Listing.updateOne({ _id: listing._id }, { $inc: { views: 1 } }, { timestamps: false });
        listing.views += 1;
    }
    return listing;
};

// Authorization: the listing must exist AND belong to the logged-in user.
const findOwnListing = async (id, userId) => {
    const listing = await Listing.findById(id);
    if (!listing) throw new AppError("Listing not found", 404);
    if (!listing.owner.equals(userId)) {
        throw new AppError("You are not allowed to change this listing", 403);
    }
    return listing;
};

export const createListing = async (userId, data) => {
    assertOwnPhotos(userId, data.photos);
    const listing = await Listing.create({ ...data, owner: userId });
    return listing.populate("owner", OWNER_FIELDS);
};

export const updateListing = async (id, userId, data) => {
    const listing = await findOwnListing(id, userId);
    if (data.photos !== undefined) assertOwnPhotos(userId, data.photos);

    const oldIds = listing.photos.map((photo) => photo.publicId);
    const { location, ...rest } = data;
    listing.set(rest);
    // Set location keys one by one so a partial update keeps the other values.
    for (const [key, value] of Object.entries(location || {})) listing.set(`location.${key}`, value);
    // Re-check the "published listings need a photo" rule when only the status changes.
    listing.markModified("photos");
    await listing.save();

    const keptIds = new Set(listing.photos.map((photo) => photo.publicId));
    await deleteUnusedAssets(oldIds.filter((publicId) => !keptIds.has(publicId)));

    return listing.populate("owner", OWNER_FIELDS);
};

export const deleteListing = async (id, userId) => {
    const listing = await findOwnListing(id, userId);
    await listing.deleteOne();
    await deleteUnusedAssets(listing.photos.map((photo) => photo.publicId));
};

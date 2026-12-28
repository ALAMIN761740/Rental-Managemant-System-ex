import bcrypt from "bcrypt";
import User from "./user.model.js";
import AppError from "../../utils/AppError.js";
import { assertOwnPhotos, deleteUnusedAssets } from "../upload/upload.service.js";

export const registerUser = async (data) => {
    if (await User.exists({ email: data.email.trim().toLowerCase() })) {
        throw new AppError("An account with this email already exists", 409);
    }
    const user = await User.create(data);
    return User.findById(user._id).select("+tokenVersion");
};

export const loginUser = async (email, password) => {
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select(
        "+password +tokenVersion"
    );
    // Same message for a wrong email and a wrong password.
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError("Invalid email or password", 401);
    }
    return user;
};

// Increasing the version makes every previously issued token invalid.
export const logoutUser = (userId) => User.findByIdAndUpdate(userId, { $inc: { tokenVersion: 1 } });

export const updateProfile = async (user, data) => {
    const oldPublicId = user.avatar?.publicId;
    if (data.avatar?.url) assertOwnPhotos(user._id, [data.avatar]);

    user.set(data);
    await user.save();

    if (data.avatar && oldPublicId && oldPublicId !== user.avatar.publicId) {
        await deleteUnusedAssets([oldPublicId]);
    }
    return user;
};

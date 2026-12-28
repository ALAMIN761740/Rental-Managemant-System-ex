import asyncHandler from "../../utils/asyncHandler.js";
import AppError from "../../utils/AppError.js";
import pick from "../../utils/pick.js";
import { setAuthCookie, clearAuthCookie } from "../../utils/generateToken.js";
import * as authService from "./auth.service.js";

// role, verified and tokenVersion are deliberately missing from these lists.
const REGISTER_FIELDS = ["fullName", "email", "password", "phone", "profession", "gender"];
const PROFILE_FIELDS = ["fullName", "phone", "profession", "gender", "institutionOrCompany", "avatar"];

const requireStrings = (body, fields) => {
    const errors = {};
    for (const field of fields) {
        if (typeof body[field] !== "string" || !body[field].trim()) errors[field] = `${field} is required`;
    }
    if (Object.keys(errors).length) throw new AppError("Please fill in all required fields", 400, errors);
};

export const register = asyncHandler(async (req, res) => {
    const data = pick(req.body, REGISTER_FIELDS);
    requireStrings(data, ["fullName", "email", "password"]);

    const user = await authService.registerUser(data);
    setAuthCookie(res, user);
    res.status(201).json({ success: true, message: "Account created successfully", data: user });
});

export const login = asyncHandler(async (req, res) => {
    const data = pick(req.body, ["email", "password"]);
    requireStrings(data, ["email", "password"]);

    const user = await authService.loginUser(data.email, data.password);
    setAuthCookie(res, user);
    res.json({ success: true, message: "Logged in successfully", data: user });
});

export const logout = asyncHandler(async (req, res) => {
    await authService.logoutUser(req.user._id);
    clearAuthCookie(res);
    res.json({ success: true, message: "Logged out successfully", data: null });
});

export const getMe = (req, res) => {
    res.json({ success: true, message: "Current user retrieved", data: req.user });
};

export const updateProfile = asyncHandler(async (req, res) => {
    const data = pick(req.body, PROFILE_FIELDS);
    if (data.avatar !== undefined) {
        data.avatar = pick(data.avatar || {}, ["url", "publicId"]);
    }
    const user = await authService.updateProfile(req.user, data);
    res.json({ success: true, message: "Profile updated successfully", data: user });
});

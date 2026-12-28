import jwt from "jsonwebtoken";
import env from "../config/env.js";
import User from "../modules/auth/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { COOKIE_NAME } from "../utils/generateToken.js";

// Authentication: find out WHO is sending the request.
const findUser = async (req) => {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) return null;

    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    const user = await User.findById(payload.id).select("+tokenVersion");
    return user && user.tokenVersion === payload.tv ? user : null;
};

export const protect = asyncHandler(async (req, _res, next) => {
    const user = await findUser(req);
    if (!user) throw new AppError("Please log in to continue", 401);
    req.user = user;
    next();
});

// For public routes where the owner gets extra access. A bad token just means "guest".
export const optionalAuth = asyncHandler(async (req, _res, next) => {
    try {
        req.user = await findUser(req);
    } catch (error) {
        if (!["JsonWebTokenError", "TokenExpiredError"].includes(error.name)) throw error;
    }
    next();
});

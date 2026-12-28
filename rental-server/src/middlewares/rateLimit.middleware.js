import { rateLimit } from "express-rate-limit";
import env from "../config/env.js";

const limiter = (limit, message, extra = {}) =>
    rateLimit({
        windowMs: 15 * 60 * 1000,
        limit,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: { success: false, message },
        ...extra,
    });

export const globalLimiter = limiter(300, "Too many requests. Please try again later.");

// Stricter limit for login and register. Only failed attempts are counted.
export const authLimiter = limiter(env.authRateLimit, "Too many attempts. Please try again in 15 minutes.", {
    skipSuccessfulRequests: true,
});

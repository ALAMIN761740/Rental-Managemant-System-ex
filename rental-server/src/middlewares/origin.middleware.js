import env from "../config/env.js";
import AppError from "../utils/AppError.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// Cookie protection (CSRF): a browser may only change data from our own frontend.
export const checkOrigin = (req, _res, next) => {
    const { origin } = req.headers;
    if (!SAFE_METHODS.includes(req.method) && origin && !env.clientUrls.includes(origin)) {
        return next(new AppError("Requests from this website are not allowed", 403));
    }
    next();
};

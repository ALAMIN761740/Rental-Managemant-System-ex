import jwt from "jsonwebtoken";
import env from "../config/env.js";

export const COOKIE_NAME = "rentspace_token";

const cookieOptions = () => ({
    httpOnly: true,
    secure: env.isProduction || env.cookieSameSite === "none",
    sameSite: env.cookieSameSite,
    path: "/",
});

export const setAuthCookie = (res, user) => {
    // tv (token version) lets the server cancel old tokens on logout.
    const token = jwt.sign({ id: user._id, tv: user.tokenVersion }, env.jwtSecret, {
        expiresIn: env.jwtExpiresIn,
    });
    const { exp } = jwt.decode(token);
    res.cookie(COOKIE_NAME, token, { ...cookieOptions(), expires: new Date(exp * 1000) });
};

export const clearAuthCookie = (res) => res.clearCookie(COOKIE_NAME, cookieOptions());

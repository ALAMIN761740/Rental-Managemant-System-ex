import dotenv from "dotenv";

dotenv.config({ quiet: true });

const isProduction = process.env.NODE_ENV === "production";

const env = {
    nodeEnv: process.env.NODE_ENV || "development",
    isProduction,
    port: Number(process.env.PORT) || 8000,
    mongoUri: process.env.MONGODB_URI,
    jwtSecret: process.env.JWT_SECRET,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
    // Several origins may be given, separated by commas. A trailing "/" is removed.
    clientUrls: (process.env.CLIENT_URL || (isProduction ? "" : "http://localhost:5173"))
        .split(",")
        .map((url) => url.trim().replace(/\/+$/, ""))
        .filter(Boolean),
    cookieSameSite: process.env.COOKIE_SAMESITE || "lax",
    trustProxy: Number(process.env.TRUST_PROXY ?? (isProduction ? 1 : 0)),
    authRateLimit: Number(process.env.AUTH_RATE_LIMIT) || 10,
    cloudinary: {
        cloudName: process.env.CLOUDINARY_CLOUD_NAME,
        apiKey: process.env.CLOUDINARY_API_KEY,
        apiSecret: process.env.CLOUDINARY_API_SECRET,
    },
};

export const hasCloudinary = Object.values(env.cloudinary).every(Boolean);

// Returns the names (never the values) of missing settings.
export const findMissingEnv = () => {
    const required = {
        MONGODB_URI: env.mongoUri,
        JWT_SECRET: env.jwtSecret,
        CLIENT_URL: env.clientUrls.length,
    };
    if (env.isProduction) {
        required.CLOUDINARY_CLOUD_NAME = env.cloudinary.cloudName;
        required.CLOUDINARY_API_KEY = env.cloudinary.apiKey;
        required.CLOUDINARY_API_SECRET = env.cloudinary.apiSecret;
    }
    return Object.keys(required).filter((name) => !required[name]);
};

export default env;

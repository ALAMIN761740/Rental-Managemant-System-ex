import env from "../config/env.js";

// Turns any error into { statusCode, message, errors }.
const describe = (err) => {
    if (err.name === "ValidationError") {
        const errors = {};
        for (const [field, detail] of Object.entries(err.errors)) {
            errors[field] = detail.name === "CastError" ? `Invalid value for ${field}` : detail.message;
        }
        return { statusCode: 400, message: Object.values(errors)[0], errors };
    }
    if (err.name === "CastError") return { statusCode: 400, message: `Invalid ${err.path === "_id" ? "id" : err.path}` };
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue || {})[0];
        const message = field === "email" ? "An account with this email already exists" : "This record already exists";
        return { statusCode: 409, message };
    }
    if (err.name === "TokenExpiredError") return { statusCode: 401, message: "Your session has expired. Please log in again." };
    if (err.name === "JsonWebTokenError") return { statusCode: 401, message: "Invalid session. Please log in again." };
    if (err.name === "MulterError") {
        return err.code === "LIMIT_FILE_SIZE"
            ? { statusCode: 400, message: "Each image must be 4 MB or smaller" }
            : { statusCode: 400, message: "Upload one image at a time using the 'image' field" };
    }
    if (err.type === "entity.parse.failed") return { statusCode: 400, message: "Invalid JSON in request body" };
    if (err.type === "entity.too.large") return { statusCode: 400, message: "Request body is too large" };

    if (err.statusCode) return { statusCode: err.statusCode, message: err.message, errors: err.errors };
    return { statusCode: 500, message: "Something went wrong on the server" };
};

// Express knows this is an error handler because it has four parameters.
export const errorHandler = (err, _req, res, _next) => {
    const { statusCode, message, errors } = describe(err);
    if (statusCode >= 500) console.error(err);

    res.status(statusCode).json({
        success: false,
        message,
        ...(errors && { errors }),
        ...(env.nodeEnv === "development" && statusCode >= 500 && { stack: err.stack }),
    });
};

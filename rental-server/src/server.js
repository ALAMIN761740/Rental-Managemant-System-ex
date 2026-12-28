import env, { findMissingEnv, hasCloudinary } from "./config/env.js";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";

const start = async () => {
    const missing = findMissingEnv();
    if (missing.length) throw new Error(`Missing environment variables: ${missing.join(", ")}`);
    if (!hasCloudinary) console.warn("Cloudinary is not configured. Image upload will not work.");

    // Connect the database before accepting requests.
    await connectDB();
    const server = app.listen(env.port, (error) => {
        if (error) throw error;
        console.log(`Server is running on port ${env.port} (${env.nodeEnv})`);
    });

    const shutdown = () => {
        server.close(async () => {
            await mongoose.disconnect();
            process.exit(0);
        });
    };
    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
};

start().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
});

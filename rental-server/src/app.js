import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import { globalLimiter } from "./middlewares/rateLimit.middleware.js";
import { checkOrigin } from "./middlewares/origin.middleware.js";
import { notFound } from "./middlewares/notFound.middleware.js";
import { errorHandler } from "./middlewares/error.middleware.js";
import authRoutes from "./modules/auth/auth.routes.js";
import listingRoutes from "./modules/listings/listing.routes.js";
import uploadRoutes from "./modules/upload/upload.routes.js";
import connectDB from "./config/db.js";
const app = express();

// Needed behind Render/Vercel so rate limiting sees the visitor's IP address.
app.set("trust proxy", env.trustProxy);

app.use(helmet());
app.use(cors({ origin: env.clientUrls, credentials: true }));
if (env.nodeEnv !== "test") app.use(morgan(env.isProduction ? "tiny" : "dev"));

// The health check is before the rate limiter so hosting checks are never blocked.
app.get("/", (_req, res) => {
    res.json({ success: true, message: "RentSpace BD server is running", data: { uptime: process.uptime() } });
});

app.get("/api", async(req, res, next)=>{
    try{
        await connectDB();
        next();
    }catch(error){
        next(error);
    }
});


app.use("/api", globalLimiter, checkOrigin);
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "100kb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/listings", listingRoutes);
app.use("/api/upload", uploadRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;

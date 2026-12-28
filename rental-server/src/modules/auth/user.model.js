import mongoose from "mongoose";
import bcrypt from "bcrypt";

export const PROFESSIONS = ["student", "teacher", "developer", "job seeker", "business owner", "other"];
export const GENDERS = ["male", "female", "other"];
export const PHONE_PATTERN = /^(\+?88)?01[3-9]\d{8}$/;

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            minLength: [3, "Full name must be at least 3 characters"],
            maxLength: [50, "Full name cannot exceed 50 characters"],
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            trim: true,
            lowercase: true,
            unique: true,
            maxLength: [100, "Email is too long"],
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minLength: [8, "Password must be at least 8 characters"],
            // bcrypt only reads the first 72 bytes of a password.
            validate: [(value) => Buffer.byteLength(value) <= 72, "Password is too long"],
            select: false,
        },
        phone: {
            type: String,
            trim: true,
            default: "",
            validate: [(value) => !value || PHONE_PATTERN.test(value), "Enter a valid Bangladeshi mobile number"],
        },
        avatar: {
            url: { type: String, default: "" },
            publicId: { type: String, default: "" },
        },
        profession: { type: String, enum: PROFESSIONS, default: "other" },
        institutionOrCompany: {
            type: String,
            trim: true,
            default: "",
            maxLength: [100, "Institution or company name is too long"],
        },
        gender: { type: String, enum: GENDERS, default: "other" },
        role: { type: String, enum: ["user", "admin"], default: "user" },
        verified: { type: Boolean, default: false },
        tokenVersion: { type: Number, default: 0, select: false },
    },
    { timestamps: true }
);

// Validation runs first (on the plain password), then this hook hashes it.
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 12);
});

// Never send internal fields in a response.
userSchema.set("toJSON", {
    transform: (_doc, user) => {
        delete user.password;
        delete user.tokenVersion;
        delete user.__v;
        return user;
    },
});

export default mongoose.model("User", userSchema);

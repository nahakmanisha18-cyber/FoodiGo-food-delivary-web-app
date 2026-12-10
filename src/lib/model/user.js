
import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            trim: true,
        },

        phoneNumber: {
            type: String,
            trim: true,
        },

        alternatePhone: {
            type: String,
            trim: true,
            default: "",
        },

        houseNo: {
            type: String,
            trim: true,
        },

        street: {
            type: String,
            trim: true,
        },

        landmark: {
            type: String,
            trim: true,
            default: "",
        },

        area: {
            type: String,
            trim: true,
        },

        city: {
            type: String,
            trim: true,
        },

        state: {
            type: String,
            trim: true,
        },

        pincode: {
            type: String,
            trim: true,
        },

        country: {
            type: String,
            trim: true,
            default: "India",
        },

        addressType: {
            type: String,
            enum: ["Home", "Work", "Other"],
            default: "Home",
        },

        isDefault: {
            type: Boolean,
            default: false,
        },
    },
    { timestamps: true }
);

const userSchema = new mongoose.Schema(
    {
        // Basic Registration Details
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
        },

        // Google Authentication
        googleId: {
            type: String,
            sparse: true,
            unique: true,
        },

        authProvider: {
            type: String,
            enum: ["local", "google"],
            default: "local",
        },

        password: {
            type: String,
            required: false,
            select: false,
        },

        // Profile Details
        phoneNumber: {
            type: String,
            default: "",
            trim: true,
        },

        profileImage: {
            type: String,
            default: "",
        },

        profileImageSource: {
            type: String,
            enum: ["", "google", "custom"],
            default: "",
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            default: "Other",
        },

        dateOfBirth: {
            type: Date,
            default: null,
        },

        // Delivery Addresses
        addresses: {
            type: [addressSchema],
            default: [],
        },

        // Account Details
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user",
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        isBlocked: {
            type: Boolean,
            default: false,
        },

        isEmailVerified: {
            type: Boolean,
            default: false,
        },

        // Food Preferences
        dietaryPreference: {
            type: String,
            enum: ["Veg", "Non-Veg", "Vegan", "No Preference"],
            default: "No Preference",
        },

        foodAllergies: {
            type: [String],
            default: [],
        },

        notificationsEnabled: {
            type: Boolean,
            default: true,
        },

        // Login Activity
        lastLogin: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

const existingUserModel = mongoose.models.User;

if (
    existingUserModel &&
    (!existingUserModel.schema.path("fullName") ||
        existingUserModel.schema.path("name"))
) {
    mongoose.deleteModel("User");
}

const User = mongoose.models.User || mongoose.model("User", userSchema);

export default User;

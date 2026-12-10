import mongoose from "mongoose";

const deliveryAreaSchema = new mongoose.Schema(
    {
        areaName: {
            type: String,
            required: true,
            trim: true,
        },
        pincode: {
            type: String,
            required: true,
            trim: true,
            match: [/^\d{6}$/, "PIN code must contain exactly 6 digits."],
        },
        city: {
            type: String,
            required: true,
            trim: true,
        },
        state: {
            type: String,
            required: true,
            trim: true,
        },
        country: {
            type: String,
            default: "India",
            trim: true,
        },
        deliveryCharge: {
            type: Number,
            required: true,
            default: 40,
            min: 0,
        },
        estimatedDeliveryTime: {
            type: Number,
            required: true,
            default: 45,
            min: 1,
        },
        minimumOrderAmount: {
            type: Number,
            default: 0,
            min: 0,
        },
        freeDeliveryAbove: {
            type: Number,
            default: null,
            min: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
    },
    { timestamps: true }
);

deliveryAreaSchema.index({ pincode: 1 }, { unique: true });

const DeliveryArea =
    mongoose.models.DeliveryArea ||
    mongoose.model("DeliveryArea", deliveryAreaSchema);

export default DeliveryArea;

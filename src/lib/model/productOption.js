
import mongoose from "mongoose";

const variantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },

    price: {
        type: Number,
        required: true,
        min: 0,
    },

    isAvailable: {
        type: Boolean,
        default: true,
    },
});

const addOnSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },

    price: {
        type: Number,
        required: true,
        min: 0,
    },

    isAvailable: {
        type: Boolean,
        default: true,
    },
});

const productOptionSchema = new mongoose.Schema(
    {
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true,
            unique: true,
        },

        variants: {
            type: [variantSchema],
            default: [],
        },

        addOns: {
            type: [addOnSchema],
            default: [],
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    { timestamps: true }
);

const ProductOption =
    mongoose.models.ProductOption ||
    mongoose.model("ProductOption", productOptionSchema);

export default ProductOption;

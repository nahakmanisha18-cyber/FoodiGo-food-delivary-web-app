
import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Product name is required"],
            trim: true,
        },

        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        description: {
            type: String,
            required: [true, "Product description is required"],
            trim: true,
        },

        image: {
            type: String,
            required: [true, "Product image is required"],
        },
        
        images: {
            type: [String],
            default: [],
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: [true, "Product category is required"],
        },

        price: {
            type: Number,
            required: [true, "Product price is required"],
            min: 0,
        },

        discountPrice: {
            type: Number,
            default: null,
            min: 0,
        },

        foodType: {
            type: String,
            enum: ["veg", "non-veg", "egg"],
            default: "veg",
        },

        preparationTime: {
            type: Number,
            default: 20,
            min: 1,
        },

        ingredients: {
            type: [String],
            default: [],
        },

        isAvailable: {
            type: Boolean,
            default: true,
        },

        stockQuantity: {
            type: Number,
            default: 0,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "Stock quantity must be a whole number",
            },
        },
        
        isFeatured: {
            type: Boolean,
            default: false,
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },

        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },

        numReviews: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

// Useful indexes for menu filtering and sorting
productSchema.index({ category: 1, status: 1 });
productSchema.index({ isAvailable: 1, status: 1 });
productSchema.index({ isFeatured: 1, status: 1 });

const Product =
    mongoose.models.Product ||
    mongoose.model("Product", productSchema);

export default Product;

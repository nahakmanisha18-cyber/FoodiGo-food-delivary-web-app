
import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Category name is required"],
            trim: true,
            unique: true,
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
            default: "",
            trim: true,
        },

        image: {
            type: String,
            required: [true, "Category image is required"],
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },

        sortOrder: {
            type: Number,
            default: 0,
        },
    },
    {
        timestamps: true,
    }
);

const Category =
    mongoose.models.Category ||
    mongoose.model("Category", categorySchema);

export default Category;

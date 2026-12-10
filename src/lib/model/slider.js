
import mongoose from "mongoose";

const sliderSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Slider title is required"],
            trim: true,
        },

        description: {
            type: String,
            required: [true, "Slider description is required"],
            trim: true,
        },

        image: {
            type: String,
            required: [true, "Slider image is required"],
        },

        buttonText: {
            type: String,
            default: "Order Now",
            trim: true,
        },

        buttonLink: {
            type: String,
            default: "/menu",
            trim: true,
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active",
        },
    },
    {
        timestamps: true,
    }
);

const Slider =
    mongoose.models.Slider ||
    mongoose.model("Slider", sliderSchema);

export default Slider;

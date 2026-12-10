

"use client";

import axios from "axios";

export const imageUpload = async (data) => {
    if (!data) {
        throw new Error("Please select an image to upload.");
    }

    const fileData = new FormData();
    fileData.append("file", data);
    fileData.append("upload_preset", "user_profile");

    try {
        const res = await axios.post(
            "https://api.cloudinary.com/v1_1/dybvgkfbn/image/upload",
            fileData
        );

        if (!res.data.secure_url) {
            throw new Error("Cloudinary did not return an image URL.");
        }

        return res.data.secure_url;
    } catch (error) {
        throw new Error(
            error.response?.data?.error?.message ||
            error.message ||
            "Image upload failed. Please try again."
        );
    }
};

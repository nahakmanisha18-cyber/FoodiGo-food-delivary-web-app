"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    createSlider,
    fetchSliderById,
    updateSlider,
} from "@/redux/action/sliderAction";
import { resetSliderState } from "@/redux/slice/sliderSlice";
import { imageUpload } from "@/service/imageUpload";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Slider.css";

const initialForm = {
    title: "",
    description: "",
    buttonText: "Order Now",
    buttonLink: "/menu",
    status: "active",
};

export default function SliderForm({ sliderId = null }) {
    const dispatch = useDispatch();
    const router = useRouter();
    const { isLoading, isFetching } = useSelector(
        (state) => state.sliderstore
    );
    const { showError, showSuccess } = useFeedback();
    const [form, setForm] = useState(initialForm);
    const [existingImage, setExistingImage] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    const [isUploading, setIsUploading] = useState(false);
    const isEditing = Boolean(sliderId);

    useEffect(() => {
        dispatch(resetSliderState());

        if (!sliderId) {
            setForm(initialForm);
            setExistingImage("");
            setImageFile(null);
            setImagePreview("");
            return undefined;
        }

        let isCurrent = true;
        dispatch(fetchSliderById(sliderId))
            .unwrap()
            .then((slider) => {
                if (!isCurrent) return;

                setForm({
                    title: slider.title || "",
                    description: slider.description || "",
                    buttonText: slider.buttonText || "Order Now",
                    buttonLink: slider.buttonLink || "/menu",
                    status: slider.status || "active",
                });
                setExistingImage(slider.image || "");
                setImagePreview(slider.image || "");
            })
            .catch((error) => {
                if (isCurrent) {
                    showError(error || "Failed to load slider.");
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [dispatch, showError, sliderId]);

    useEffect(() => {
        if (!imagePreview || !imagePreview.startsWith("blob:")) return undefined;
        return () => URL.revokeObjectURL(imagePreview);
    }, [imagePreview]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((currentForm) => ({ ...currentForm, [name]: value }));
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0] || null;
        if (file && !file.type.startsWith("image/")) {
            setImageFile(null);
            setImagePreview(existingImage);
            showError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        setImageFile(file);
        setImagePreview(file ? URL.createObjectURL(file) : existingImage);
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        dispatch(resetSliderState());

        if (!isEditing && !imageFile) {
            showError("Please choose an image to upload.");
            return;
        }

        setIsUploading(true);

        try {
            const image = imageFile ? await imageUpload(imageFile) : existingImage;
            const result = isEditing
                ? await dispatch(updateSlider({
                    id: sliderId,
                    sliderData: { ...form, image },
                }))
                : await dispatch(createSlider({ ...form, image }));

            if (
                (isEditing && updateSlider.fulfilled.match(result)) ||
                (!isEditing && createSlider.fulfilled.match(result))
            ) {
                showSuccess(isEditing ? "Slider updated successfully." : "Slider added successfully.");
                router.push("/admin/slider");
            } else {
                showError(result.payload || "Failed to save slider.");
            }
        } catch (error) {
            showError(error.message || "Image upload failed. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <section className="slider-admin-page">
            <div className="slider-admin-heading">
                <div>
                  
                    <h1>{isEditing ? "Edit Slider" : "Add Slider"}</h1>
                    <p className="slider-admin-description">
                        {isEditing
                            ? "Update the details of this promotional slide."
                            : "Add a promotional slide to your storefront."}
                    </p>
                </div>
                <Link className="slider-admin-secondary-button" href="/admin/slider">
                    Back to sliders
                </Link>
            </div>

            {isFetching && isEditing ? (
                <div className="slider-admin-form-card" aria-busy="true">
                    Loading...
                </div>
            ) : (
                <form className="slider-admin-form-card" onSubmit={handleSubmit}>
                    <div className="slider-admin-form-grid">
                        <label className="slider-admin-field">
                            <span>Title</span>
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="e.g. Fresh meals, delivered fast"
                                maxLength={120}
                                required
                            />
                        </label>

                        <label className="slider-admin-field">
                            <span>Slider image </span>
                            <input
                                type="file"
                                name="image"
                                accept="image/*"
                                onChange={handleImageChange}
                                required={!isEditing}
                            />
                            <small>
                                {isEditing
                                    ? "Choose a new image only if you want to replace the current one."
                                    : "Select an image file to upload to Cloudinary."}
                            </small>
                        </label>

                        {imagePreview && (
                            <div className="slider-admin-image-preview">
                                <img src={imagePreview} alt="Slider image preview" />
                            </div>
                        )}

                        <label className="slider-admin-field slider-admin-field-full">
                            <span>Description</span>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Write a short description for this slide"
                                rows={4}
                                maxLength={500}
                                required
                            />
                        </label>

                        <label className="slider-admin-field">
                            <span>Button text</span>
                            <input
                                name="buttonText"
                                value={form.buttonText}
                                onChange={handleChange}
                                placeholder="Order Now"
                            />
                        </label>

                        <label className="slider-admin-field">
                            <span>Button link</span>
                            <input
                                name="buttonLink"
                                value={form.buttonLink}
                                onChange={handleChange}
                                placeholder="/menu"
                            />
                        </label>

                        <label className="slider-admin-field">
                            <span>Status</span>
                            <select name="status" value={form.status} onChange={handleChange}>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </label>
                    </div>

                    <div className="slider-admin-form-actions">
                        <Link className="slider-admin-secondary-button" href="/admin/slider">
                            Cancel
                        </Link>
                        <button
                            className="slider-admin-add-button"
                            type="submit"
                            disabled={isLoading || isUploading || (isEditing && isFetching)}
                        >
                            {isUploading
                                ? "Uploading image..."
                                : isLoading
                                    ? "Saving..."
                                    : isEditing
                                        ? "Update Slider"
                                        : "Save Slider"}
                        </button>
                    </div>
                </form>
            )}
            <LoadingOverlay
                isOpen={isFetching || isLoading || isUploading}
                message="Loading..."
            />
        </section>
    );
}

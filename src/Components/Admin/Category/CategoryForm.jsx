"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    createCategory,
    getAllCategories,
    updateCategory,
} from "@/redux/action/categoryAction";
import { resetCategoryState } from "@/redux/slice/categorySlice";
import { imageUpload } from "@/service/imageUpload";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Category.css";

const initialForm = {
    name: "",
    description: "",
    status: "active",
    sortOrder: "0",
};

export default function CategoryForm({ categoryId = null }) {
    const dispatch = useDispatch();
    const router = useRouter();
    const { isLoading, isFetching } = useSelector(
        (state) => state.categorystore
    );
    const { showError, showSuccess } = useFeedback();
    const [form, setForm] = useState(initialForm);
    const [existingImage, setExistingImage] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState("");
    
    const [isUploading, setIsUploading] = useState(false);
    const [isCategoryLoaded, setIsCategoryLoaded] = useState(!categoryId);
    const isEditing = Boolean(categoryId);
    const slug = useMemo(
        () =>
            form.name
                .toLowerCase()
                .trim()
                .replace(/[^a-z0-9]+/g, "-")
                .replace(/^-|-$/g, ""),
        [form.name]
    );

    useEffect(() => {
        dispatch(resetCategoryState());

        if (!categoryId) {
            setForm(initialForm);
            setExistingImage("");
            setImageFile(null);
            setImagePreview("");
          setIsCategoryLoaded(true);
            return undefined;
        }

        let isCurrent = true;
        setIsCategoryLoaded(false);
        dispatch(getAllCategories())
            .unwrap()
            .then(({ categories = [] }) => {
                if (!isCurrent) return;

                const category = categories.find(
                    (item) => String(item._id) === String(categoryId)
                );

                if (!category) {
                    showError("Category not found.");
                    router.replace("/admin/categories");
                    return;
                }

                setForm({
                    name: category.name || "",
                    description: category.description || "",
                    status: category.status || "active",
                    sortOrder: String(category.sortOrder ?? 0),
                });
                setExistingImage(category.image || "");
                setImagePreview(category.image || "");
               
                setIsCategoryLoaded(true);
            })
            .catch((error) => {
                if (isCurrent) {
                    showError(error || "Failed to load category.");
                    router.replace("/admin/categories");
                }
            });

        return () => {
            isCurrent = false;
        };
    }, [categoryId, dispatch, router, showError]);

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
        dispatch(resetCategoryState());

        if (!isEditing && !imageFile) {
            showError("Please choose an image to upload.");
            return;
        }

        setIsUploading(true);
        try {
            const image = imageFile ? await imageUpload(imageFile) : existingImage;
            const categoryData = {
                ...form,
                sortOrder: Number(form.sortOrder),
                image,
            };
            const result = isEditing
                ? await dispatch(
                    updateCategory({ id: categoryId, categoryData })
                )
                : await dispatch(createCategory(categoryData));

            if (
                (isEditing && updateCategory.fulfilled.match(result)) ||
                (!isEditing && createCategory.fulfilled.match(result))
            ) {
                showSuccess(
                    isEditing
                        ? "Category updated successfully."
                        : "Category added successfully."
                );
                router.push("/admin/categories");
            } else {
                showError(result.payload || "Failed to save category.");
            }
        } catch (error) {
            showError(error.message || "Image upload failed. Please try again.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <section className="category-admin-page">
            <div className="category-admin-heading">
                <div>
                    <h1>{isEditing ? "Edit Category" : "Add Category"}</h1>
                    <p>
                        {isEditing
                            ? "Update the details of this storefront category."
                            : "Add a new category to organize your products."}
                    </p>
                </div>
                <Link
                    className="category-admin-secondary-button"
                    href="/admin/categories"
                >
                    Back to categories
                </Link>
            </div>

            {isCategoryLoaded && (
                <form className="category-admin-form-card" onSubmit={handleSubmit}>
                    <div className="category-admin-form-grid">
                        <label className="category-admin-field">
                            <span>Category name</span>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Desserts"
                                maxLength={100}
                                required
                            />
                        </label>

                        <label className="category-admin-field">
                            <span>Slug</span>
                            <input
                                name="slug"
                                value={slug}
                                readOnly
                                placeholder="Generated from category name"
                            />
                            <small>Generated automatically from the category name.</small>
                        </label>

                        <label className="category-admin-field">
                            <span>Category image</span>
                            <input
                                type="file"
                                name="image"
                                accept="image/*"
                                onChange={handleImageChange}
                                required={!isEditing}
                            />
                            <small>
                                {isEditing
                                    ? "Choose an image only if you want to replace the current one."
                                    : "Select an image file to upload."}
                            </small>
                        </label>

                        {imagePreview && (
                            <div className="category-admin-image-preview">
                                <img src={imagePreview} alt="Category preview" />
                            </div>
                        )}

                        <label className="category-admin-field category-admin-field-full">
                            <span>Description</span>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Add a short description (optional)"
                                rows={4}
                                maxLength={500}
                            />
                        </label>

                        <label className="category-admin-field">
                            <span>Sort order</span>
                            <input
                                type="number"
                                name="sortOrder"
                                value={form.sortOrder}
                                onChange={handleChange}
                                min="0"
                                step="1"
                            />
                        </label>

                        <label className="category-admin-field">
                            <span>Status</span>
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                            >
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </label>

                      
                    </div>

                    <div className="category-admin-form-actions">
                        <Link
                            className="category-admin-secondary-button"
                            href="/admin/categories"
                        >
                            Cancel
                        </Link>
                        <button
                            className="category-admin-primary-button"
                            type="submit"
                            disabled={
                                isLoading ||
                                isUploading ||
                                !isCategoryLoaded ||
                                isFetching
                            }
                        >
                            {isUploading
                                ? "Uploading image..."
                                : isLoading
                                    ? "Saving..."
                                    : isEditing
                                        ? "Update Category"
                                        : "Save Category"}
                        </button>
                    </div>
                </form>
            )}
            <LoadingOverlay
                isOpen={!isCategoryLoaded || isFetching || isLoading || isUploading}
                message={
                    isUploading
                        ? "Uploading image..."
                        : isLoading
                            ? "Saving category..."
                            : "Loading category form..."
                }
            />
        </section>
    );
}
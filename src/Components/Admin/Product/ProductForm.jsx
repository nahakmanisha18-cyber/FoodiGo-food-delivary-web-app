"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    createProduct,
    fetchProductById,
    updateProduct,
} from "@/redux/action/productAction";
import {
    createProductOption,
    getProductOptionDetails,
    updateProductOption,
} from "@/redux/action/productOptionAction";
import { getAllCategories } from "@/redux/action/categoryAction";
import { resetProductState } from "@/redux/slice/productSlice";
import { imageUpload } from "@/service/imageUpload";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Product.css";

const initialForm = {
    name: "",
    description: "",
    category: "",
    price: "",
    discountPrice: "",
    stockQuantity: "0",
    foodType: "veg",
    preparationTime: "20",
    ingredients: "",
    isAvailable: true,
    isFeatured: false,
    status: "active",
    rating: "0",
    numReviews: "0",
};

const initialVariants = [];

const initialAddOns = [];

const formatDate = (value) =>
    value ? new Date(value).toLocaleString() : "";

export default function ProductForm({ productId = null }) {
    const dispatch = useDispatch();
    const router = useRouter();
    const { isLoading, isFetching } = useSelector(
        (state) => state.productstore
    );
    const { categories } = useSelector((state) => state.categorystore);
    const { showError, showSuccess } = useFeedback();
    const [form, setForm] = useState(initialForm);
    const [imageFile, setImageFile] = useState(null);
    const [existingImage, setExistingImage] = useState("");
    const [imagePreview, setImagePreview] = useState("");
    const [galleryImages, setGalleryImages] = useState([]);
    const [timestamps, setTimestamps] = useState({
        createdAt: "",
        updatedAt: "",
    });

    const [variants, setVariants] = useState(initialVariants);
    const [addOns, setAddOns] = useState(initialAddOns);
    const [existingOptionId, setExistingOptionId] = useState(null);


    const [isUploading, setIsUploading] = useState(false);
    const [isDataLoaded, setIsDataLoaded] = useState(!productId);
    const isEditing = Boolean(productId);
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
        dispatch(resetProductState());
        let isCurrent = true;
        setIsDataLoaded(false);

        const loadFormData = async () => {
            try {
                const categoryResponse = await dispatch(getAllCategories()).unwrap();
                if (!isCurrent) return;

                if (productId) {
                    const product = await dispatch(fetchProductById(productId)).unwrap();
                    if (!isCurrent) return;
                    const optionResponse = await dispatch(
                        getProductOptionDetails(productId)
                    ).unwrap();

                    const productOption = optionResponse.productOption;

                    if (productOption) {
                        setExistingOptionId(productOption._id);

                        setVariants(
                            (productOption.variants || []).map((item) => ({
                                name: item.name || "",
                                price: String(item.price ?? ""),
                                isAvailable: item.isAvailable ?? true,
                            }))
                        );

                        setAddOns(
                            (productOption.addOns || []).map((item) => ({
                                name: item.name || "",
                                price: String(item.price ?? ""),
                                isAvailable: item.isAvailable ?? true,
                            }))
                        );
                    } else {
                        setExistingOptionId(null);
                        setVariants([]);
                        setAddOns([]);
                    }


                    setForm({
                        name: product.name || "",
                        description: product.description || "",
                        category: String(product.category?._id || product.category || ""),
                        price: String(product.price ?? ""),
                        discountPrice:
                            product.discountPrice === null ||
                                product.discountPrice === undefined
                                ? ""
                                : String(product.discountPrice),
                        stockQuantity: String(product.stockQuantity ?? 0),
                        foodType: product.foodType || "veg",
                        preparationTime: String(product.preparationTime ?? 20),
                        ingredients: Array.isArray(product.ingredients)
                            ? product.ingredients.join(", ")
                            : "",
                        isAvailable: product.isAvailable ?? true,
                        isFeatured: product.isFeatured ?? false,
                        status: product.status || "active",
                        rating: String(product.rating ?? 0),
                        numReviews: String(product.numReviews ?? 0),
                    });
                    setExistingImage(product.image || "");
                    setImagePreview(product.image || "");
                    setGalleryImages(
                        (product.images || []).map((url) => ({
                            url,
                            file: null,
                        }))
                    );
                    setTimestamps({
                        createdAt: product.createdAt || "",
                        updatedAt: product.updatedAt || "",
                    });
                } else {
                    setForm((current) => ({
                        ...initialForm,
                        category:
                            current.category ||
                            categoryResponse.categories?.[0]?._id ||
                            "",
                    }));
                    setExistingImage("");
                    setImageFile(null);
                    setImagePreview("");
                    setGalleryImages([]);
                    setTimestamps({ createdAt: "", updatedAt: "" });
                }

                setIsDataLoaded(true);
            } catch (error) {
                if (isCurrent) {
                    showError(error || "Failed to load product form data.");
                    if (productId) {
                        router.replace("/admin/products");
                    } else {
                        setIsDataLoaded(true);
                    }
                }
            }
        };

        loadFormData();
        return () => {
            isCurrent = false;
        };
    }, [dispatch, productId, router, showError]);


    useEffect(() => {
        if (!imagePreview || !imagePreview.startsWith("blob:")) return undefined;
        return () => URL.revokeObjectURL(imagePreview);
    }, [imagePreview]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    // ================= VARIANTS =================

    const handleAddVariant = () => {
        setVariants((prev) => [
            ...prev,
            {
                name: "",
                price: "",
                isAvailable: true,
            },
        ]);
    };

    const handleVariantChange = (index, field, value) => {
        setVariants((prev) =>
            prev.map((variant, i) =>
                i === index
                    ? { ...variant, [field]: value }
                    : variant
            )
        );
    };

    const handleRemoveVariant = (index) => {
        setVariants((prev) => prev.filter((_, i) => i !== index));
    };


    // ================= ADD-ONS =================

    const handleAddOn = () => {
        setAddOns((prev) => [
            ...prev,
            {
                name: "",
                price: "",
                isAvailable: true,
            },
        ]);
    };

    const handleAddOnChange = (index, field, value) => {
        setAddOns((prev) =>
            prev.map((addOn, i) =>
                i === index
                    ? { ...addOn, [field]: value }
                    : addOn
            )
        );
    };

    const handleRemoveAddOn = (index) => {
        setAddOns((prev) => prev.filter((_, i) => i !== index));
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

    const handleGalleryImagesChange = (event) => {
        const files = Array.from(event.target.files || []);

        const validFiles = files.filter((file) =>
            file.type.startsWith("image/")
        );

        if (validFiles.length !== files.length) {
            showError("Please select only image files.");
        }

        if (galleryImages.length + validFiles.length > 8) {
            showError("You can upload maximum 8 additional images.");
            event.target.value = "";
            return;
        }

        const newImages = validFiles.map((file) => ({
            file,
            url: URL.createObjectURL(file),
        }));

        setGalleryImages((prev) => [...prev, ...newImages]);

        event.target.value = "";
    };

    const handleRemoveGalleryImage = (index) => {
        setGalleryImages((prev) => {
            const selectedImage = prev[index];

            if (selectedImage?.file && selectedImage.url.startsWith("blob:")) {
                URL.revokeObjectURL(selectedImage.url);
            }

            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        dispatch(resetProductState());

        if (!isEditing && !imageFile) {
            showError("Please choose a product image.");
            return;
        }

        const price = Number(form.price);
        const discountPrice =
            form.discountPrice === "" ? null : Number(form.discountPrice);
        const stockQuantity = Number(form.stockQuantity);
        if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
            showError("Stock quantity must be a whole number of zero or more.");
            return;
        }

        if (
            discountPrice !== null &&
            (!Number.isFinite(discountPrice) || discountPrice >= price)
        ) {
            showError("Discount price must be less than the regular price.");
            return;
        }

        setIsUploading(true);
        try {
            const image = imageFile ? await imageUpload(imageFile) : existingImage;

            const uploadedGalleryImages = await Promise.all(
                galleryImages.map(async (item) => {
                    if (item.file) {
                        return await imageUpload(item.file);
                    }

                    return item.url;
                })
            );

            if (uploadedGalleryImages.some((url) => !url)) {
                throw new Error("Some gallery images failed to upload.");
            }

            const productData = {
                ...form,
                image,
                images: uploadedGalleryImages,
                price,
                discountPrice,
                stockQuantity,
                preparationTime: Number(form.preparationTime),
                ingredients: form.ingredients
                    .split(/[\n,]/)
                    .map((ingredient) => ingredient.trim())
                    .filter(Boolean),
                rating: Number(form.rating),
                numReviews: Number(form.numReviews),
            };
            const response = isEditing
                ? await dispatch(
                    updateProduct({
                        id: productId,
                        productData,
                    })
                ).unwrap()
                : await dispatch(createProduct(productData)).unwrap();
            const savedProduct =
                response.product || response.data?.product || response;

            // 2. Get Product ID

            const savedProductId = savedProduct._id || savedProduct.product?._id;

            if (!savedProductId) {
                throw new Error(
                    "Product saved, but product ID was not returned by the API."
                );
            }


            // 3. Prepare Product Options

            const hasVariants = variants.length > 0;
            const hasAddOns = addOns.length > 0;

            if (hasVariants || hasAddOns) {
                const invalidVariant = variants.some(
                    (item) =>
                        !item.name.trim() ||
                        item.price === "" ||
                        !Number.isFinite(Number(item.price)) ||
                        Number(item.price) < 0
                );

                const invalidAddOn = addOns.some(
                    (item) =>
                        !item.name.trim() ||
                        item.price === "" ||
                        !Number.isFinite(Number(item.price)) ||
                        Number(item.price) < 0
                );

                if (invalidVariant || invalidAddOn) {
                    throw new Error(
                        "Please enter a valid name and price for every variant and add-on."
                    );
                }

                const optionData = {
                    product: savedProductId,

                    variants: variants.map((item) => ({
                        name: item.name.trim(),
                        price: Number(item.price),
                        isAvailable: item.isAvailable,
                    })),

                    addOns: addOns.map((item) => ({
                        name: item.name.trim(),
                        price: Number(item.price),
                        isAvailable: item.isAvailable,
                    })),
                };


                // 4. Create or Update Product Options

                if (existingOptionId) {
                    await dispatch(
                        updateProductOption({
                            id: existingOptionId,
                            optionData,
                        })
                    ).unwrap();
                } else {
                    await dispatch(
                        createProductOption(optionData)
                    ).unwrap();
                }
            } else if (isEditing && existingOptionId) {
                // If all options are removed, delete the existing options document.
                // We will add this delete action in the next step if needed.
            }


            // 5. Success

            showSuccess(
                isEditing
                    ? "Product updated successfully."
                    : "Product added successfully."
            );

            router.push("/admin/products");
        } catch (error) {
            showError(
                typeof error === "string"
                    ? error
                    : error.message || "Image upload failed. Please try again."
            );
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <section className="product-admin-page">
            <div className="product-admin-heading">
                <div>
                    <h1>{isEditing ? "Edit Product" : "Add Product"}</h1>
                    <p>
                        {isEditing
                            ? "Update product details, pricing, and availability."
                            : "Add a product to your menu and select its category."}
                    </p>
                </div>
                <Link
                    className="product-admin-secondary-button"
                    href="/admin/products"
                >
                    Back to products
                </Link>
            </div>

            {isDataLoaded && (
                <form className="product-admin-form-card" onSubmit={handleSubmit}>
                    <div className="product-admin-form-grid">
                        <label className="product-admin-field">
                            <span>Product name</span>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Paneer Tikka"
                                maxLength={120}
                                required
                            />
                        </label>

                        <label className="product-admin-field">
                            <span>Slug</span>
                            <input
                                name="slug"
                                value={slug}
                                readOnly
                                placeholder="Generated from product name"
                            />
                            <small>Generated automatically from the product name.</small>
                        </label>

                        <label className="product-admin-field">
                            <span>Category</span>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>
                                    Select a category
                                </option>
                                {categories.map((category) => (
                                    <option key={category._id} value={category._id}>
                                        {category.name}
                                        {category.status === "inactive" ? " (inactive)" : ""}
                                    </option>
                                ))}
                            </select>
                            {categories.length === 0 && (
                                <small>
                                    Create a category before adding products.
                                </small>
                            )}
                        </label>

                        <label className="product-admin-field">
                            <span>Product image</span>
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
                            <div className="product-admin-image-preview">
                                <img src={imagePreview} alt="Product preview" />
                            </div>
                        )}

                        {/* Additional Product Images */}
                        <div className="product-admin-field product-admin-field-full">

                            <span>Additional Product Images</span>

                            <input
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleGalleryImagesChange}
                            />

                            <small>
                                Upload up to 8 additional images for the product gallery.
                            </small>

                            {galleryImages.length > 0 && (
                                <div className="product-gallery-preview">

                                    {galleryImages.map((item, index) => (
                                        <div
                                            className="product-gallery-preview-item"
                                            key={item.url}
                                        >
                                            <img
                                                src={item.url}
                                                alt={`Product gallery ${index + 1}`}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => handleRemoveGalleryImage(index)}
                                                aria-label="Remove image"
                                            >
                                                <i className="bi bi-x-lg"></i>
                                            </button>
                                        </div>
                                    ))}

                                </div>
                            )}

                        </div>


                        <label className="product-admin-field product-admin-field-full">
                            <span>Description</span>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Describe the product"
                                rows={4}
                                maxLength={1000}
                                required
                            />
                        </label>

                        <label className="product-admin-field">
                            <span>Price (₹)</span>
                            <input
                                type="number"
                                name="price"
                                value={form.price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </label>

                        <label className="product-admin-field">
                            <span>Discount price (₹)</span>
                            <input
                                type="number"
                                name="discountPrice"
                                value={form.discountPrice}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                max={form.price || undefined}
                                placeholder="Optional"
                            />
                            <small>Leave blank if there is no discount.</small>
                        </label>

                        <label className="product-admin-field">
                            <span>Stock quantity</span>
                            <input
                                type="number"
                                name="stockQuantity"
                                value={form.stockQuantity}
                                onChange={handleChange}
                                min="0"
                                step="1"
                                required
                            />
                            <small>Enter the number of items available to sell.</small>
                        </label>

                        {/* ================= PRODUCT VARIANTS ================= */}

                        <div className="product-admin-field product-admin-field-full">
                            <div className="product-option-heading">
                                <div>
                                    <h3>Product Variants</h3>
                                    <small>
                                        Add different sizes or quantities with their prices.
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="product-admin-secondary-button"
                                    onClick={handleAddVariant}
                                >
                                    + Add Variant
                                </button>
                            </div>

                            {variants.map((variant, index) => (
                                <div className="product-option-row" key={index}>
                                    <label className="product-admin-field">
                                        <span>Variant Name</span>
                                        <input
                                            type="text"
                                            value={variant.name}
                                            onChange={(e) =>
                                                handleVariantChange(index, "name", e.target.value)
                                            }
                                            placeholder="e.g. Small, Medium, Large"
                                        />
                                    </label>

                                    <label className="product-admin-field">
                                        <span>Original Price (₹)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={variant.price}
                                            onChange={(e) =>
                                                handleVariantChange(index, "price", e.target.value)
                                            }
                                            placeholder="Enter price"
                                        />
                                    </label>

                                    <label className="product-admin-check-field">
                                        <input
                                            type="checkbox"
                                            checked={variant.isAvailable}
                                            onChange={(e) =>
                                                handleVariantChange(
                                                    index,
                                                    "isAvailable",
                                                    e.target.checked
                                                )
                                            }
                                        />
                                        <span>Available</span>
                                    </label>

                                    <button
                                        type="button"
                                        className="product-option-remove"
                                        onClick={() => handleRemoveVariant(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}

                            {variants.length === 0 && (
                                <small>No variants added. Product will use its regular price.</small>
                            )}
                        </div>


                        {/* ================= PRODUCT ADD-ONS ================= */}

                        <div className="product-admin-field product-admin-field-full">
                            <div className="product-option-heading">
                                <div>
                                    <h3>Product Add-ons</h3>
                                    <small>
                                        Add extra items customers can select with this product.
                                    </small>
                                </div>

                                <button
                                    type="button"
                                    className="product-admin-secondary-button"
                                    onClick={handleAddOn}
                                >
                                    + Add Add-on
                                </button>
                            </div>

                            {addOns.map((addOn, index) => (
                                <div className="product-option-row" key={index}>
                                    <label className="product-admin-field">
                                        <span>Add-on Name</span>
                                        <input
                                            type="text"
                                            value={addOn.name}
                                            onChange={(e) =>
                                                handleAddOnChange(index, "name", e.target.value)
                                            }
                                            placeholder="e.g. Extra Cheese"
                                        />
                                    </label>

                                    <label className="product-admin-field">
                                        <span>Price (₹)</span>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={addOn.price}
                                            onChange={(e) =>
                                                handleAddOnChange(index, "price", e.target.value)
                                            }
                                            placeholder="Enter price"
                                        />
                                    </label>

                                    <label className="product-admin-check-field">
                                        <input
                                            type="checkbox"
                                            checked={addOn.isAvailable}
                                            onChange={(e) =>
                                                handleAddOnChange(
                                                    index,
                                                    "isAvailable",
                                                    e.target.checked
                                                )
                                            }
                                        />
                                        <span>Available</span>
                                    </label>

                                    <button
                                        type="button"
                                        className="product-option-remove"
                                        onClick={() => handleRemoveAddOn(index)}
                                    >
                                        Remove
                                    </button>
                                </div>
                            ))}

                            {addOns.length === 0 && (
                                <small>No add-ons added.</small>
                            )}
                        </div>

                        <label className="product-admin-field">
                            <span>Food type</span>
                            <select
                                name="foodType"
                                value={form.foodType}
                                onChange={handleChange}
                            >
                                <option value="veg">Vegetarian</option>
                                <option value="non-veg">Non-vegetarian</option>
                                <option value="egg">Contains egg</option>
                            </select>
                        </label>

                        <label className="product-admin-field">
                            <span>Preparation time (minutes)</span>
                            <input
                                type="number"
                                name="preparationTime"
                                value={form.preparationTime}
                                onChange={handleChange}
                                min="1"
                                step="1"
                                required
                            />
                        </label>

                        <label className="product-admin-field product-admin-field-full">
                            <span>Ingredients</span>
                            <textarea
                                name="ingredients"
                                value={form.ingredients}
                                onChange={handleChange}
                                placeholder="Add ingredients separated by commas"
                                rows={3}
                            />
                            <small>Separate ingredients with commas or new lines.</small>
                        </label>

                        <label className="product-admin-field">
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

                        <label className="product-admin-field">
                            <span>Rating (0–5)</span>
                            <input
                                type="number"
                                name="rating"
                                value={form.rating}
                                onChange={handleChange}
                                min="0"
                                max="5"
                                step="0.1"
                            />
                        </label>

                        <label className="product-admin-field">
                            <span>Number of reviews</span>
                            <input
                                type="number"
                                name="numReviews"
                                value={form.numReviews}
                                onChange={handleChange}
                                min="0"
                                step="1"
                            />
                        </label>

                        <label className="product-admin-check-field">
                            <input
                                type="checkbox"
                                name="isAvailable"
                                checked={form.isAvailable}
                                onChange={handleChange}
                            />
                            <span>Available to order</span>
                        </label>

                        <label className="product-admin-check-field">
                            <input
                                type="checkbox"
                                name="isFeatured"
                                checked={form.isFeatured}
                                onChange={handleChange}
                            />
                            <span>Featured product</span>
                        </label>

                        {isEditing && (
                            <>
                                <label className="product-admin-field">
                                    <span>Created at</span>
                                    <input value={formatDate(timestamps.createdAt)} readOnly />
                                </label>
                                <label className="product-admin-field">
                                    <span>Updated at</span>
                                    <input value={formatDate(timestamps.updatedAt)} readOnly />
                                </label>
                            </>
                        )}
                    </div>

                    <div className="product-admin-form-actions">
                        <Link
                            className="product-admin-secondary-button"
                            href="/admin/products"
                        >
                            Cancel
                        </Link>
                        <button
                            className="product-admin-primary-button"
                            type="submit"
                            disabled={
                                isLoading ||
                                isUploading ||
                                isFetching ||
                                !isDataLoaded ||
                                categories.length === 0
                            }
                        >
                            {isUploading
                                ? "Uploading image..."
                                : isLoading
                                    ? "Saving..."
                                    : isEditing
                                        ? "Update Product"
                                        : "Save Product"}
                        </button>
                    </div>
                </form>
            )}
            <LoadingOverlay
                isOpen={!isDataLoaded || isFetching || isLoading || isUploading}
                message={
                    isUploading
                        ? "Uploading image..."
                        : isLoading
                            ? "Saving product..."
                            : "Loading product form..."
                }
            />
        </section>
    );
}
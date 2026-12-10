"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteProduct, getAllProducts } from "@/redux/action/productAction";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Product.css";

const getDisplayId = (product) =>
    String(product._id || product.id || "").slice(-6).toUpperCase();

const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(price) || 0);

export default function Product() {
    const dispatch = useDispatch();
    const {
        products,
        errorMessage,
        fetchStatus,
        isFetching,
        isLoading,
    } = useSelector((state) => state.productstore);
    const { showError, showSuccess } = useFeedback();
    const [productToDelete, setProductToDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        dispatch(getAllProducts())
            .unwrap()
            .catch((error) => showError(error || "Failed to load products."));
    }, [dispatch, showError]);

    const categories = useMemo(() => {
        const byId = new Map();
        products.forEach((product) => {
            if (product.category?._id) {
                byId.set(String(product.category._id), product.category.name);
            }
        });
        return [...byId.entries()].map(([id, name]) => ({ id, name }));
    }, [products]);

    const filteredProducts = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return products.filter((product) => {
            const matchesSearch = [
                product.name,
                product.slug,
                product.description,
                product.category?.name,
                product.foodType,
                getDisplayId(product),
            ].some((value) => String(value || "").toLowerCase().includes(query));
            const matchesCategory =
                categoryFilter === "all" ||
                String(product.category?._id || product.category) === categoryFilter;
            const matchesStatus =
                statusFilter === "all" ||
                (product.status || "active") === statusFilter;

            return matchesSearch && matchesCategory && matchesStatus;
        });
    }, [products, searchQuery, categoryFilter, statusFilter]);

    const handleDelete = async () => {
        if (!productToDelete) return;

        const result = await dispatch(deleteProduct(productToDelete._id));
        if (deleteProduct.fulfilled.match(result)) {
            showSuccess("Product deleted successfully.");
        } else {
            showError(result.payload || "Failed to delete product.");
        }
        setProductToDelete(null);
    };

    if (fetchStatus === "loading" || fetchStatus === "idle") {
        return <LoadingOverlay isOpen message="Loading..." />;
    }

    if (fetchStatus === "failed") {
        return (
            <section className="product-admin-page">
                <div className="product-admin-error" role="alert">
                    <h1>Could not load products</h1>
                    <p>{errorMessage || "Please try again."}</p>
                    <button
                        className="product-admin-primary-button"
                        type="button"
                        onClick={() =>
                            dispatch(getAllProducts())
                                .unwrap()
                                .catch((error) =>
                                    showError(error || "Failed to load products.")
                                )
                        }
                    >
                        Try again
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="product-admin-page">
            <div className="product-admin-heading">
                <div>
                    <h1>Products</h1>
                    <p>Manage menu items, pricing, availability, and categories.</p>
                </div>
                <Link
                    className="product-admin-primary-button"
                    href="/admin/products/form"
                >
                    <span aria-hidden="true">+</span>
                    Add Product
                </Link>
            </div>

            <div className="product-admin-table-card">
                <div className="product-admin-table-heading">
                    <label className="product-admin-search">
                        <i className="bi bi-search" aria-hidden="true" />
                        <span className="product-admin-visually-hidden">
                            Search products
                        </span>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search products..."
                        />
                    </label>
                    <label className="product-admin-filter">
                        <span className="product-admin-visually-hidden">
                            Filter by category
                        </span>
                        <select
                            value={categoryFilter}
                            onChange={(event) => setCategoryFilter(event.target.value)}
                        >
                            <option value="all">All categories</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="product-admin-filter">
                        <span className="product-admin-visually-hidden">
                            Filter by status
                        </span>
                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="all">All statuses</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <span className="product-admin-count">
                        {filteredProducts.length}{" "}
                        {filteredProducts.length === 1 ? "product" : "products"}
                    </span>
                </div>

                <div className="product-admin-table-scroll">
                    <table className="product-admin-table">
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Product</th>
                                <th scope="col">Category</th>
                                <th scope="col">Price</th>
                                <th scope="col">Stock</th>
                                <th scope="col">Food type</th>
                                <th scope="col">Availability</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.length === 0 ? (
                                <tr>
                                    <td className="product-admin-empty" colSpan={9}>
                                        <strong>No products yet</strong>
                                        <span>Add your first product to see it listed here.</span>
                                        <Link href="/admin/products/form">
                                            Create a product
                                        </Link>
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td className="product-admin-empty" colSpan={9}>
                                        <strong>No matching products</strong>
                                        <span>Try changing your search or filters.</span>
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => (
                                    <tr key={product._id || product.id}>
                                        <td>
                                            <span className="product-admin-id">
                                                #{getDisplayId(product)}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="product-admin-product-cell">
                                                <img
                                                    className="product-admin-thumbnail"
                                                    src={product.image}
                                                    alt={product.name}
                                                    loading="lazy"
                                                />
                                                <div>
                                                    <strong>{product.name}</strong>
                                                    <span>{product.slug}</span>
                                                    {product.isFeatured && (
                                                        <small>Featured</small>
                                                    )}
                                                </div>
                                            </div>
                                        </td>
                                        <td>{product.category?.name || "—"}</td>
                                        <td className="product-admin-price">
                                            {product.discountPrice !== null &&
                                            product.discountPrice !== undefined ? (
                                                <>
                                                    <strong>
                                                        {formatPrice(product.discountPrice)}
                                                    </strong>
                                                    <del>{formatPrice(product.price)}</del>
                                                </>
                                            ) : (
                                                <strong>{formatPrice(product.price)}</strong>
                                            )}
                                        </td>
                                        <td>
                                            <span
                                                className={`product-admin-status ${
                                                    Number(product.stockQuantity) > 0
                                                        ? "is-available"
                                                        : "is-unavailable"
                                                }`}
                                            >
                                                {Number(product.stockQuantity) || 0}
                                                {Number(product.stockQuantity || 0) <= 0
                                                    ? " · Out of stock"
                                                    : ""}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`product-admin-food-type is-${product.foodType || "veg"}`}
                                            >
                                                {product.foodType || "veg"}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`product-admin-status is-${product.isAvailable && Number(product.stockQuantity) > 0 ? "available" : "unavailable"}`}
                                            >
                                                {!product.isAvailable
                                                    ? "Unavailable"
                                                    : Number(product.stockQuantity) > 0
                                                        ? "Available"
                                                        : "Out of stock"}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`product-admin-status is-${product.status || "active"}`}
                                            >
                                                {product.status || "active"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="product-admin-row-actions">
                                                <Link
                                                    className="product-admin-action-button"
                                                    href={`/admin/products/form?id=${product._id}`}
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    className="product-admin-action-button is-delete"
                                                    type="button"
                                                    onClick={() => setProductToDelete(product)}
                                                    disabled={isLoading}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {productToDelete && (
                <div
                    className="product-delete-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isLoading) {
                            setProductToDelete(null);
                        }
                    }}
                >
                    <section
                        className="product-delete-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="product-delete-title"
                        aria-describedby="product-delete-description"
                    >
                        <div className="product-delete-dialog-icon" aria-hidden="true">
                            <i className="bi bi-trash3" />
                        </div>
                        <h2 id="product-delete-title">Delete product?</h2>
                        <p id="product-delete-description">
                            Are you sure you want to delete{" "}
                            <strong>{productToDelete.name}</strong>? Products used in
                            orders cannot be deleted.
                        </p>
                        <div className="product-delete-dialog-actions">
                            <button
                                className="product-admin-secondary-button"
                                type="button"
                                onClick={() => setProductToDelete(null)}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="product-admin-delete-confirm"
                                type="button"
                                onClick={handleDelete}
                                disabled={isLoading}
                            >
                                {isLoading ? "Deleting..." : "Delete product"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
            <LoadingOverlay isOpen={isFetching || isLoading} message="Loading..." />
        </section>
    );
}
"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    deleteCategory,
    getAllCategories,
} from "@/redux/action/categoryAction";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Category.css";

const getDisplayId = (category) =>
    String(category._id || category.id || "").slice(-6).toUpperCase();

export default function Category() {
    const dispatch = useDispatch();
    const {
        categories,
        errorMessage,
        fetchStatus,
        isFetching,
        isLoading,
    } = useSelector((state) => state.categorystore);
    const { showError, showSuccess } = useFeedback();
    const [categoryToDelete, setCategoryToDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    useEffect(() => {
        dispatch(getAllCategories())
            .unwrap()
            .catch((error) => showError(error || "Failed to load categories."));
    }, [dispatch, showError]);

    const filteredCategories = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return categories.filter((category) => {
            const matchesSearch = [
                category.name,
                category.description,
                category.slug,
                getDisplayId(category),
            ].some((value) => value?.toLowerCase().includes(query));
            const matchesStatus =
                statusFilter === "all" ||
                (category.status || "active") === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [categories, searchQuery, statusFilter]);

    const handleDelete = async () => {
        if (!categoryToDelete) return;

        const category = categoryToDelete;
        const result = await dispatch(deleteCategory(category._id));

        if (deleteCategory.fulfilled.match(result)) {
            showSuccess("Category deleted successfully.");
        } else {
            showError(result.payload || "Failed to delete category.");
        }
        setCategoryToDelete(null);
    };

    if (fetchStatus === "loading" || fetchStatus === "idle") {
        return <LoadingOverlay isOpen message="Loading..." />;
    }

    if (fetchStatus === "failed") {
        return (
            <section className="category-admin-page">
                <div className="category-admin-error" role="alert">
                    <h1>Could not load categories</h1>
                    <p>{errorMessage || "Please try again."}</p>
                    <button
                        className="category-admin-primary-button"
                        type="button"
                        onClick={() =>
                            dispatch(getAllCategories())
                                .unwrap()
                                .catch((error) =>
                                    showError(error || "Failed to load categories.")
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
        <section className="category-admin-page">
            <div className="category-admin-heading">
                <div>
                    <h1>Categories</h1>
                    <p>Manage the categories shown on your storefront.</p>
                </div>
                <Link
                    className="category-admin-primary-button"
                    href="/admin/categories/form"
                >
                    <span aria-hidden="true">+</span>
                    Add Category
                </Link>
            </div>

            <div className="category-admin-table-card">
                <div className="category-admin-table-heading">
                    <label className="category-admin-search">
                        <i className="bi bi-search" aria-hidden="true" />
                        <span className="category-admin-visually-hidden">
                            Search categories
                        </span>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search categories..."
                        />
                    </label>
                    <label className="category-admin-status-filter">
                        <span className="category-admin-visually-hidden">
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
                    <span className="category-admin-count">
                        {filteredCategories.length}{" "}
                        {filteredCategories.length === 1 ? "category" : "categories"}
                    </span>
                </div>

                <div className="category-admin-table-scroll">
                    <table className="category-admin-table">
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Image</th>
                                <th scope="col">Name</th>
                                <th scope="col">Description</th>
                                <th scope="col">Order</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {categories.length === 0 ? (
                                <tr>
                                    <td className="category-admin-empty" colSpan={7}>
                                        <strong>No categories yet</strong>
                                        <span>Add your first category to see it listed here.</span>
                                        <Link href="/admin/categories/form">
                                            Create a category
                                        </Link>
                                    </td>
                                </tr>
                            ) : filteredCategories.length === 0 ? (
                                <tr>
                                    <td className="category-admin-empty" colSpan={7}>
                                        <strong>No matching categories</strong>
                                        <span>Try changing your search or status filter.</span>
                                    </td>
                                </tr>
                            ) : (
                                filteredCategories.map((category) => (
                                    <tr key={category._id || category.id}>
                                        <td>
                                            <span className="category-admin-id">
                                                #{getDisplayId(category)}
                                            </span>
                                        </td>
                                        <td>
                                            <img
                                                className="category-admin-thumbnail"
                                                src={category.image}
                                                alt={category.name}
                                                loading="lazy"
                                            />
                                        </td>
                                        <td className="category-admin-name">
                                            <strong>{category.name}</strong>
                                            <span>{category.slug}</span>
                                        </td>
                                        <td className="category-admin-description-cell">
                                            {category.description || "—"}
                                        </td>
                                        <td>{category.sortOrder ?? 0}</td>
                                        <td>
                                            <span
                                                className={`category-admin-status is-${category.status || "active"}`}
                                            >
                                                {category.status || "active"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="category-admin-row-actions">
                                                <Link
                                                    className="category-admin-action-button"
                                                    href={`/admin/categories/form?id=${category._id}`}
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    className="category-admin-action-button is-delete"
                                                    type="button"
                                                    onClick={() => setCategoryToDelete(category)}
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

            {categoryToDelete && (
                <div
                    className="category-delete-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isLoading) {
                            setCategoryToDelete(null);
                        }
                    }}
                >
                    <section
                        className="category-delete-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="category-delete-title"
                        aria-describedby="category-delete-description"
                    >
                        <div className="category-delete-dialog-icon" aria-hidden="true">
                            <i className="bi bi-trash3" />
                        </div>
                        <h2 id="category-delete-title">Delete category?</h2>
                        <p id="category-delete-description">
                            Are you sure you want to delete{" "}
                            <strong>{categoryToDelete.name}</strong>? This action cannot
                            be undone. Categories with products cannot be deleted.
                        </p>
                        <div className="category-delete-dialog-actions">
                            <button
                                className="category-admin-secondary-button"
                                type="button"
                                onClick={() => setCategoryToDelete(null)}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="category-admin-delete-confirm"
                                type="button"
                                onClick={handleDelete}
                                disabled={isLoading}
                            >
                                {isLoading ? "Deleting..." : "Delete category"}
                            </button>
                        </div>
                    </section>
                </div>
            )}
            <LoadingOverlay isOpen={isFetching || isLoading} message="Loading..." />
        </section>
    );
}
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { deleteSlider, fetchSliders } from "@/redux/action/sliderAction";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./Slider.css";

const getDisplayId = (slider) =>
    String(slider._id || slider.id || "").slice(-6).toUpperCase();

export default function Slider() {
    const dispatch = useDispatch();
    const { sliders, isFetching, isLoading, fetchStatus } = useSelector(
        (state) => state.sliderstore
    );
    const { showError, showSuccess } = useFeedback();
    const [sliderToDelete, setSliderToDelete] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filteredSliders = sliders.filter((slider) => {
        const matchesSearch = [
            slider.title,
            slider.description,
            slider.buttonText,
            getDisplayId(slider),
        ].some((value) => value?.toLowerCase().includes(normalizedQuery));
        const matchesStatus =
            statusFilter === "all" || (slider.status || "active") === statusFilter;

        return matchesSearch && matchesStatus;
    });

    useEffect(() => {
        dispatch(fetchSliders())
            .unwrap()
            .catch((error) => showError(error || "Failed to load sliders."));
    }, [dispatch, showError]);

    const handleDelete = async () => {
        const slider = sliderToDelete;
        if (!slider) return;

        setSliderToDelete(null);
        const result = await dispatch(deleteSlider(slider._id));
        if (deleteSlider.fulfilled.match(result)) {
            showSuccess("Slider deleted successfully.");
        } else {
            showError(result.payload || "Failed to delete slider.");
        }
    };

    if (fetchStatus === "loading" || fetchStatus === "idle") {
        return <LoadingOverlay isOpen message="Loading..." />;
    }

    if (fetchStatus === "failed") {
        return null;
    }

    return (
        <section className="slider-admin-page">
            <div className="slider-admin-heading">
                <div>
                    
                    <h1>Slider Page</h1>
                    <p className="slider-admin-description">
                        Manage the promotional slides shown on your storefront.
                    </p>
                </div>
                <Link className="slider-admin-add-button" href="/admin/slider/form">
                    <span aria-hidden="true">+</span>
                    Add Slider
                </Link>
            </div>

            <div className="slider-admin-table-card">
                <div className="slider-admin-table-heading">
                    <div className="slider-admin-filters">
                        <label className="slider-admin-search">
                            <i className="bi bi-search" aria-hidden="true" />
                            <span className="slider-admin-visually-hidden">Search sliders</span>
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(event) => setSearchQuery(event.target.value)}
                                placeholder="Search sliders..."
                            />
                        </label>
                        <label className="slider-admin-status-filter">
                            <span className="slider-admin-visually-hidden">Filter by status</span>
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                            >
                                <option value="all">All statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </label>
                    </div>
                    
                </div>

                <div className="slider-admin-table-scroll">
                    <table className="slider-admin-table">
                        <thead>
                            <tr>
                                <th scope="col">Id</th>
                                <th scope="col">Image</th>
                                <th scope="col">Title</th>
                                <th scope="col">Description</th>
                                <th scope="col">Button</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {sliders.length === 0 ? (
                                <tr>
                                    <td className="slider-admin-empty" colSpan={7}>
                                        
                                        <strong>No sliders yet</strong>
                                        <span>Add your first slider to see it listed here.</span>
                                        <Link href="/admin/slider/form">Create a slider</Link>
                                    </td>
                                </tr>
                            ) : filteredSliders.length === 0 ? (
                                <tr>
                                    <td className="slider-admin-empty" colSpan={7}>
                                        <span className="slider-admin-empty-icon" aria-hidden="true">
                                            <i className="bi bi-search" />
                                        </span>
                                        <strong>No matching sliders</strong>
                                    </td>
                                </tr>
                            ) : (
                                filteredSliders.map((slider) => (
                                    <tr key={slider._id || slider.id}>
                                        <td>
                                            <span className="slider-admin-id">
                                                #{getDisplayId(slider)}
                                            </span>
                                        </td>
                                        <td>
                                            <img
                                                className="slider-admin-thumbnail"
                                                src={slider.image}
                                                alt={slider.title}
                                            />
                                        </td>
                                        <td className="slider-admin-title-cell">{slider.title}</td>
                                        <td>{slider.description}</td>
                                        <td>{slider.buttonText || "Order Now"}</td>
                                        <td>
                                            <span className={`slider-admin-status is-${slider.status || "active"}`}>
                                                {slider.status || "active"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="slider-admin-row-actions">
                                                <Link
                                                    className="slider-admin-action-button"
                                                    href={`/admin/slider/form?id=${slider._id}`}
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    className="slider-admin-action-button is-delete"
                                                    type="button"
                                                    onClick={() => setSliderToDelete(slider)}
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
            {sliderToDelete && (
                <div
                    className="slider-delete-dialog-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget && !isLoading) {
                            setSliderToDelete(null);
                        }
                    }}
                >
                    <section
                        className="slider-delete-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="slider-delete-title"
                        aria-describedby="slider-delete-description"
                    >
                        <div className="slider-delete-dialog-icon" aria-hidden="true">
                            <i className="bi bi-trash3" />
                        </div>
                        <h2 id="slider-delete-title">Delete slider?</h2>
                        <p id="slider-delete-description">
                            Are you sure you want to delete <strong>{sliderToDelete.title}</strong>?
                            This action cannot be undone.
                        </p>
                        <div className="slider-delete-dialog-actions">
                            <button
                                className="slider-admin-secondary-button"
                                type="button"
                                onClick={() => setSliderToDelete(null)}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="slider-delete-confirm-button"
                                type="button"
                                onClick={handleDelete}
                                disabled={isLoading}
                            >
                                Delete slider
                            </button>
                        </div>
                    </section>
                </div>
            )}
            <LoadingOverlay
                isOpen={isFetching || isLoading}
                message="Loading..."
            />
        </section>
    );
}

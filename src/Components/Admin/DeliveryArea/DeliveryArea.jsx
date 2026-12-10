"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import {
    deleteDeliveryArea,
    getAllDeliveryAreas,
    updateDeliveryArea,
} from "@/redux/action/deliveryAreaAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import "./DeliveryArea.css";

const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);
const getDisplayId = (area) =>
    String(area._id || "").slice(-6).toUpperCase();

export default function DeliveryArea() {
    const dispatch = useDispatch();
    const {
        deliveryAreas,
        errorMessage,
        fetchStatus,
        isFetching,
        isLoading,
    } = useSelector((state) => state.deliveryAreastore);
    const { showError, showSuccess } = useFeedback();
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [areaToDelete, setAreaToDelete] = useState(null);

    useEffect(() => {
        dispatch(getAllDeliveryAreas())
            .unwrap()
            .catch((error) =>
                showError(error || "Failed to load delivery areas.")
            );
    }, [dispatch, showError]);

    const filteredAreas = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return deliveryAreas.filter((area) => {
            const matchesSearch = [
                area.areaName,
                area.pincode,
                area.city,
                area.state,
                getDisplayId(area),
            ].some((value) => String(value || "").toLowerCase().includes(query));
            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" ? area.isActive : !area.isActive);
            return matchesSearch && matchesStatus;
        });
    }, [deliveryAreas, searchQuery, statusFilter]);

    const handleToggleActive = async (area) => {
        const result = await dispatch(
            updateDeliveryArea({
                id: area._id,
                deliveryAreaData: { isActive: !area.isActive },
            })
        );

        if (updateDeliveryArea.fulfilled.match(result)) {
            showSuccess(
                `Delivery area ${area.isActive ? "deactivated" : "activated"}.`
            );
        } else {
            showError(result.payload || "Failed to update delivery area.");
        }
    };

    const handleDelete = async () => {
        if (!areaToDelete) return;

        const result = await dispatch(deleteDeliveryArea(areaToDelete._id));
        if (deleteDeliveryArea.fulfilled.match(result)) {
            showSuccess("Delivery area deleted successfully.");
        } else {
            showError(result.payload || "Failed to delete delivery area.");
        }
        setAreaToDelete(null);
    };

    if (fetchStatus === "loading" || fetchStatus === "idle") {
        return <LoadingOverlay isOpen message="Loading delivery areas..." />;
    }

    if (fetchStatus === "failed") {
        return (
            <section className="delivery-area-admin-page">
                <div className="delivery-area-admin-error" role="alert">
                    <h1>Could not load delivery areas</h1>
                    <p>{errorMessage || "Please try again."}</p>
                    <button
                        className="delivery-area-admin-primary-button"
                        type="button"
                        onClick={() =>
                            dispatch(getAllDeliveryAreas())
                                .unwrap()
                                .catch((error) =>
                                    showError(
                                        error || "Failed to load delivery areas."
                                    )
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
        <section className="delivery-area-admin-page">
            <div className="delivery-area-admin-heading">
                <div>
                    <h1>Delivery Areas</h1>
                    <p>Manage PIN codes, delivery charges, and service availability.</p>
                </div>
                <Link
                    className="delivery-area-admin-primary-button"
                    href="/admin/delivery-area/create"
                >
                    <span aria-hidden="true">+</span>
                    Add Delivery Area
                </Link>
            </div>

            <div className="delivery-area-admin-table-card">
                <div className="delivery-area-admin-table-heading">
                    <label className="delivery-area-admin-search">
                        <i className="bi bi-search" aria-hidden="true" />
                        <span className="delivery-area-admin-visually-hidden">
                            Search delivery areas
                        </span>
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search PIN code, area, or city..."
                        />
                    </label>
                    <label className="delivery-area-admin-filter">
                        <span className="delivery-area-admin-visually-hidden">
                            Filter by availability
                        </span>
                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="all">All areas</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </label>
                    <span className="delivery-area-admin-count">
                        {filteredAreas.length}{" "}
                        {filteredAreas.length === 1 ? "area" : "areas"}
                    </span>
                </div>

                <div className="delivery-area-admin-table-scroll">
                    <table className="delivery-area-admin-table">
                        <thead>
                            <tr>
                                <th scope="col">ID</th>
                                <th scope="col">Area / PIN code</th>
                                <th scope="col">City / State</th>
                                <th scope="col">Delivery charge</th>
                                <th scope="col">Delivery time</th>
                                <th scope="col">Minimum order</th>
                                <th scope="col">Status</th>
                                <th scope="col">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deliveryAreas.length === 0 ? (
                                <tr>
                                    <td className="delivery-area-admin-empty" colSpan={8}>
                                        <strong>No delivery areas yet</strong>
                                        <span>
                                            Add a PIN code to start checking delivery
                                            availability.
                                        </span>
                                        <Link href="/admin/delivery-area/create">
                                            Create a delivery area
                                        </Link>
                                    </td>
                                </tr>
                            ) : filteredAreas.length === 0 ? (
                                <tr>
                                    <td className="delivery-area-admin-empty" colSpan={8}>
                                        <strong>No matching delivery areas</strong>
                                        <span>
                                            Try a different search or availability filter.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                filteredAreas.map((area) => (
                                    <tr key={area._id}>
                                        <td>
                                            <span className="delivery-area-admin-id">
                                                #{getDisplayId(area)}
                                            </span>
                                        </td>
                                        <td>
                                            <strong className="delivery-area-admin-name">
                                                {area.areaName}
                                            </strong>
                                            <span className="delivery-area-admin-subtext">
                                                {area.pincode}
                                            </span>
                                        </td>
                                        <td>
                                            <strong className="delivery-area-admin-name">
                                                {area.city}
                                            </strong>
                                            <span className="delivery-area-admin-subtext">
                                                {area.state}
                                            </span>
                                        </td>
                                        <td>₹{formatPrice(area.deliveryCharge)}</td>
                                        <td>{area.estimatedDeliveryTime} min</td>
                                        <td>₹{formatPrice(area.minimumOrderAmount)}</td>
                                        <td>
                                            <span
                                                className={`delivery-area-admin-status ${
                                                    area.isActive
                                                        ? "is-active"
                                                        : "is-inactive"
                                                }`}
                                            >
                                                {area.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="delivery-area-admin-actions">
                                                <Link
                                                    className="delivery-area-admin-action-button"
                                                    href={`/admin/delivery-area/edit/${area._id}`}
                                                >
                                                    Edit
                                                </Link>
                                                <button
                                                    className="delivery-area-admin-action-button"
                                                    type="button"
                                                    onClick={() =>
                                                        handleToggleActive(area)
                                                    }
                                                    disabled={isLoading}
                                                >
                                                    {area.isActive
                                                        ? "Deactivate"
                                                        : "Activate"}
                                                </button>
                                                <button
                                                    className="delivery-area-admin-action-button is-delete"
                                                    type="button"
                                                    onClick={() =>
                                                        setAreaToDelete(area)
                                                    }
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

            {areaToDelete && (
                <div
                    className="delivery-area-delete-backdrop"
                    onMouseDown={(event) => {
                        if (
                            event.target === event.currentTarget &&
                            !isLoading
                        ) {
                            setAreaToDelete(null);
                        }
                    }}
                >
                    <section
                        className="delivery-area-delete-dialog"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="delivery-area-delete-title"
                    >
                        <div className="delivery-area-delete-icon" aria-hidden="true">
                            <i className="bi bi-trash3" />
                        </div>
                        <h2 id="delivery-area-delete-title">
                            Delete delivery area?
                        </h2>
                        <p>
                            Delete <strong>{areaToDelete.areaName}</strong> for PIN
                            code <strong>{areaToDelete.pincode}</strong>? This
                            cannot be undone.
                        </p>
                        <div className="delivery-area-delete-actions">
                            <button
                                className="delivery-area-admin-secondary-button"
                                type="button"
                                onClick={() => setAreaToDelete(null)}
                                disabled={isLoading}
                            >
                                Cancel
                            </button>
                            <button
                                className="delivery-area-admin-delete-confirm"
                                type="button"
                                onClick={handleDelete}
                                disabled={isLoading}
                            >
                                {isLoading ? "Deleting..." : "Delete area"}
                            </button>
                        </div>
                    </section>
                </div>
            )}

            <LoadingOverlay isOpen={isFetching} message="Loading delivery areas..." />
        </section>
    );
}

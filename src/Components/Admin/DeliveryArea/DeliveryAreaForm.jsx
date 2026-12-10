"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import {
    createDeliveryArea,
    getAllDeliveryAreas,
    updateDeliveryArea,
} from "@/redux/action/deliveryAreaAction";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import "./DeliveryArea.css";

const initialForm = {
    areaName: "",
    pincode: "",
    city: "",
    state: "",
    country: "India",
    deliveryCharge: "40",
    estimatedDeliveryTime: "45",
    minimumOrderAmount: "0",
    freeDeliveryAbove: "",
    isActive: true,
    description: "",
};

const getFormFromArea = (area) => ({
    areaName: area.areaName || "",
    pincode: area.pincode || "",
    city: area.city || "",
    state: area.state || "",
    country: area.country || "India",
    deliveryCharge: String(area.deliveryCharge ?? 40),
    estimatedDeliveryTime: String(area.estimatedDeliveryTime ?? 45),
    minimumOrderAmount: String(area.minimumOrderAmount ?? 0),
    freeDeliveryAbove:
        area.freeDeliveryAbove === null ||
        area.freeDeliveryAbove === undefined
            ? ""
            : String(area.freeDeliveryAbove),
    isActive: area.isActive !== false,
    description: area.description || "",
});

export default function DeliveryAreaForm({ areaId = null }) {
    const dispatch = useDispatch();
    const router = useRouter();
    const { deliveryAreas, fetchStatus, isFetching, isLoading } = useSelector(
        (state) => state.deliveryAreastore
    );
    const { showError, showSuccess } = useFeedback();
    const [form, setForm] = useState(initialForm);
    const [isAreaLoaded, setIsAreaLoaded] = useState(!areaId);
    const isEditing = Boolean(areaId);

    useEffect(() => {
        if (!areaId) {
            setForm(initialForm);
            setIsAreaLoaded(true);
            return undefined;
        }

        let isCurrent = true;
        setIsAreaLoaded(false);
        dispatch(getAllDeliveryAreas())
            .unwrap()
            .then(({ deliveryAreas: areas = [] }) => {
                if (!isCurrent) return;
                const area = areas.find(
                    (item) => String(item._id) === String(areaId)
                );
                if (!area) {
                    showError("Delivery area not found.");
                    router.replace("/admin/delivery-area");
                    return;
                }
                setForm(getFormFromArea(area));
                setIsAreaLoaded(true);
            })
            .catch((error) => {
                if (!isCurrent) return;
                showError(error || "Failed to load delivery area.");
                router.replace("/admin/delivery-area");
            });

        return () => {
            isCurrent = false;
        };
    }, [areaId, dispatch, router, showError]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;
        setForm((current) => ({
            ...current,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        const deliveryAreaData = {
            ...form,
            deliveryCharge: Number(form.deliveryCharge),
            estimatedDeliveryTime: Number(form.estimatedDeliveryTime),
            minimumOrderAmount: Number(form.minimumOrderAmount),
            freeDeliveryAbove:
                form.freeDeliveryAbove === ""
                    ? null
                    : Number(form.freeDeliveryAbove),
        };

        const result = isEditing
            ? await dispatch(
                updateDeliveryArea({ id: areaId, deliveryAreaData })
            )
            : await dispatch(createDeliveryArea(deliveryAreaData));

        const action = isEditing ? updateDeliveryArea : createDeliveryArea;
        if (action.fulfilled.match(result)) {
            showSuccess(
                isEditing
                    ? "Delivery area updated successfully."
                    : "Delivery area created successfully."
            );
            router.push("/admin/delivery-area");
        } else {
            showError(result.payload || "Failed to save delivery area.");
        }
    };

    const isFormBusy = isLoading || isFetching || !isAreaLoaded;

    return (
        <section className="delivery-area-admin-page">
            <div className="delivery-area-admin-heading">
                <div>
                    <h1>{isEditing ? "Edit Delivery Area" : "Add Delivery Area"}</h1>
                    <p>
                        Configure the PIN code and delivery rules for this area.
                    </p>
                </div>
                <Link
                    className="delivery-area-admin-secondary-button"
                    href="/admin/delivery-area"
                >
                    Back to delivery areas
                </Link>
            </div>

            {isAreaLoaded && (
                <form
                    className="delivery-area-admin-form-card"
                    onSubmit={handleSubmit}
                >
                    <div className="delivery-area-admin-form-grid">
                        <label className="delivery-area-admin-field">
                            <span>Area name</span>
                            <input
                                name="areaName"
                                value={form.areaName}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>PIN code</span>
                            <input
                                name="pincode"
                                value={form.pincode}
                                onChange={handleChange}
                                inputMode="numeric"
                                pattern="[0-9]{6}"
                                maxLength={6}
                                required
                            />
                            <small>Enter the 6-digit Indian PIN code.</small>
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>City</span>
                            <input
                                name="city"
                                value={form.city}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>State</span>
                            <input
                                name="state"
                                value={form.state}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>Country</span>
                            <input
                                name="country"
                                value={form.country}
                                onChange={handleChange}
                                maxLength={100}
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>Delivery charge (₹)</span>
                            <input
                                name="deliveryCharge"
                                type="number"
                                value={form.deliveryCharge}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>Estimated delivery time (minutes)</span>
                            <input
                                name="estimatedDeliveryTime"
                                type="number"
                                value={form.estimatedDeliveryTime}
                                onChange={handleChange}
                                min="1"
                                step="any"
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>Minimum order amount (₹)</span>
                            <input
                                name="minimumOrderAmount"
                                type="number"
                                value={form.minimumOrderAmount}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                            />
                        </label>
                        <label className="delivery-area-admin-field">
                            <span>Free delivery above (₹)</span>
                            <input
                                name="freeDeliveryAbove"
                                type="number"
                                value={form.freeDeliveryAbove}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                            />
                            <small>Leave blank to disable free delivery.</small>
                        </label>
                        <label className="delivery-area-admin-field delivery-area-admin-status-field">
                            <span>Availability</span>
                            <span className="delivery-area-admin-checkbox">
                                <input
                                    name="isActive"
                                    type="checkbox"
                                    checked={form.isActive}
                                    onChange={handleChange}
                                />
                                <span>Customers can order in this area</span>
                            </span>
                        </label>
                        <label className="delivery-area-admin-field delivery-area-admin-field-full">
                            <span>Description</span>
                            <textarea
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                rows={4}
                                maxLength={500}
                            />
                        </label>
                    </div>

                    <div className="delivery-area-admin-form-actions">
                        <Link
                            className="delivery-area-admin-secondary-button"
                            href="/admin/delivery-area"
                        >
                            Cancel
                        </Link>
                        <button
                            className="delivery-area-admin-primary-button"
                            type="submit"
                            disabled={isFormBusy}
                        >
                            {isLoading
                                ? "Saving..."
                                : isEditing
                                    ? "Update Delivery Area"
                                    : "Create Delivery Area"}
                        </button>
                    </div>
                </form>
            )}

            <LoadingOverlay
                isOpen={isFetching || (!isAreaLoaded && isEditing)}
                message="Loading delivery area..."
            />
        </section>
    );
}

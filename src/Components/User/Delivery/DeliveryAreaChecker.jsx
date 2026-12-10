"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    checkDeliveryArea,
} from "@/redux/action/deliveryAreaAction";
import { clearDeliveryCheck } from "@/redux/slice/deliveryAreaSlice";
import "./DeliveryAreaChecker.css";

const isValidPincode = (value) => /^\d{6}$/.test(value);
const formatPrice = (amount) => Math.trunc(Number(amount) || 0).toFixed(2);

export default function DeliveryAreaChecker({
    pincode = "",
    isAddressPincode = false,
    onPincodeChange,
    pricing,
}) {
    const dispatch = useDispatch();
    const {
        checkResult,
        checkedPincode,
        checkStatus,
        checkErrorMessage,
    } = useSelector((state) => state.deliveryAreastore);
    const [inputError, setInputError] = useState("");
    const normalizedPincode = String(pincode || "").trim();

    useEffect(() => {
        if (!isAddressPincode) return;

        setInputError("");
        dispatch(clearDeliveryCheck());
        if (!normalizedPincode) return;
        if (!isValidPincode(normalizedPincode)) {
            setInputError("The selected address must have a valid 6-digit PIN code.");
            return;
        }

        dispatch(checkDeliveryArea(normalizedPincode));
    }, [dispatch, isAddressPincode, normalizedPincode]);

    const resultMatchesInput =
        Boolean(normalizedPincode) &&
        checkedPincode === normalizedPincode &&
        checkResult?.pincode === normalizedPincode;
    const isChecking =
        checkStatus === "loading" && checkedPincode === normalizedPincode;
    const errorMessage =
        inputError ||
        (checkStatus === "failed" && checkedPincode === normalizedPincode
            ? checkErrorMessage
            : "");
    const deliveryArea = resultMatchesInput
        ? checkResult.deliveryArea
        : null;
    const isAvailable =
        resultMatchesInput && checkResult.isAvailable && deliveryArea;

    const handleChange = (event) => {
        if (isAddressPincode) return;
        setInputError("");
        onPincodeChange(event.target.value);
        dispatch(clearDeliveryCheck());
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!isValidPincode(normalizedPincode)) {
            setInputError("Enter a valid 6-digit PIN code.");
            dispatch(clearDeliveryCheck());
            return;
        }

        setInputError("");
        dispatch(checkDeliveryArea(normalizedPincode));
    };

    return (
        <section
            className="delivery-area-checker checkout-card"
            aria-labelledby="delivery-area-checker-title"
        >
            <div className="checkout-section-heading">
                <div>
                    <p className="checkout-section-eyebrow">Delivery coverage</p>
                    <h2 id="delivery-area-checker-title">
                        Check your delivery area
                    </h2>
                </div>
            </div>

            <form
                className="delivery-area-checker-form"
                onSubmit={handleSubmit}
            >
                <label htmlFor="checkout-delivery-pincode">PIN code</label>
                <div className="delivery-area-checker-input-row">
                    <input
                        id="checkout-delivery-pincode"
                        type="text"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        maxLength={6}
                        pattern="[0-9]{6}"
                        placeholder="Enter 6-digit PIN code"
                        value={pincode}
                        readOnly={isAddressPincode}
                        onChange={handleChange}
                        aria-describedby="delivery-pincode-help"
                    />
                    <button
                        type="submit"
                        disabled={isChecking || !normalizedPincode}
                    >
                        {isChecking ? "Checking..." : "Check"}
                    </button>
                </div>
                <small id="delivery-pincode-help">
                    {isAddressPincode
                        ? "Using the PIN code from your selected delivery address."
                        : "Choose a saved address to use its PIN code for checkout."}
                </small>
            </form>

            {isChecking && (
                <div className="delivery-area-checker-status" role="status">
                    <span className="delivery-area-checker-spinner" />
                    Checking delivery availability...
                </div>
            )}

            {errorMessage && (
                <p className="delivery-area-checker-error" role="alert">
                    {errorMessage}
                </p>
            )}

            {resultMatchesInput && !checkResult.isAvailable && (
                <p className="delivery-area-checker-unavailable" role="status">
                    Sorry! FoodiGo delivery is not available in this area yet.
                </p>
            )}

            {isAvailable && (
                <div className="delivery-area-checker-result" role="status">
                    <div className="delivery-area-checker-result-heading">
                        <span className="delivery-area-checker-success-icon">
                            <i className="bi bi-check-lg" aria-hidden="true" />
                        </span>
                        <div>
                            <strong>Delivery available in this area.</strong>
                            <span>{deliveryArea.areaName}</span>
                        </div>
                    </div>
                    <div className="delivery-area-checker-details">
                        <span>
                            {deliveryArea.city}, {deliveryArea.state}
                        </span>
                        <span>
                            Delivery charge:{" "}
                            <strong>
                                ₹
                                {formatPrice(
                                    pricing?.deliveryCharge ??
                                        deliveryArea.deliveryCharge
                                )}
                            </strong>
                        </span>
                        <span>
                            Estimated delivery:{" "}
                            <strong>
                                {deliveryArea.estimatedDeliveryTime} minutes
                            </strong>
                        </span>
                        {Number(deliveryArea.minimumOrderAmount) > 0 && (
                            <span>
                                Minimum order:{" "}
                                <strong>
                                    ₹{formatPrice(deliveryArea.minimumOrderAmount)}
                                </strong>
                            </span>
                        )}
                        {deliveryArea.freeDeliveryAbove !== null &&
                            deliveryArea.freeDeliveryAbove !== undefined && (
                                <span>
                                    {pricing?.freeDeliveryEligible
                                        ? "Free delivery applied."
                                        : `Free delivery on orders of ₹${formatPrice(
                                            deliveryArea.freeDeliveryAbove
                                        )} or more.`}
                                </span>
                            )}
                    </div>
                    {pricing?.minimumOrderMet === false &&
                        pricing.minimumOrderAmount > 0 && (
                            <p className="delivery-area-checker-minimum">
                                Add ₹
                                {formatPrice(pricing.minimumOrderRemaining)} more
                                to meet this area&apos;s minimum order.
                            </p>
                        )}
                </div>
            )}
        </section>
    );
}

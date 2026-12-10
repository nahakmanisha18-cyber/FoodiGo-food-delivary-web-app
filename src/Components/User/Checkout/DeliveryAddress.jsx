"use client";

import { useState } from "react";
import Link from "next/link";

const emptyAddress = {
    fullName: "",
    phoneNumber: "",
    alternatePhone: "",
    houseNo: "",
    street: "",
    landmark: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    addressType: "Home",
};

const addressFields = [
    {
        name: "fullName",
        label: "Full name",
        required: true,
        maxLength: 100,
        autoComplete: "shipping name",
    },
    {
        name: "phoneNumber",
        label: "Phone number",
        required: true,
        type: "tel",
        maxLength: 30,
        autoComplete: "shipping tel",
    },
    {
        name: "alternatePhone",
        label: "Alternate phone",
        type: "tel",
        maxLength: 30,
    },
    {
        name: "houseNo",
        label: "House / flat number",
        required: true,
        maxLength: 100,
        autoComplete: "shipping address-line1",
    },
    {
        name: "street",
        label: "Street",
        required: true,
        maxLength: 160,
        autoComplete: "shipping address-line2",
    },
    { name: "landmark", label: "Landmark", maxLength: 160 },
    { name: "area", label: "Area", required: true, maxLength: 100 },
    {
        name: "city",
        label: "City",
        required: true,
        maxLength: 100,
        autoComplete: "shipping address-level2",
    },
    {
        name: "state",
        label: "State",
        required: true,
        maxLength: 100,
        autoComplete: "shipping address-level1",
    },
    {
        name: "pincode",
        label: "Postal code",
        required: true,
        maxLength: 20,
        autoComplete: "shipping postal-code",
    },
    {
        name: "country",
        label: "Country",
        required: true,
        maxLength: 100,
        autoComplete: "shipping country-name",
    },
];

export default function DeliveryAddress({
    addresses = [],
    selectedAddressId,
    onSelectAddress,
    onAddAddress,
    isSaving = false,
    isLoading = false,
    loadError = "",
    onRetry,
    canAddAddress = false,
}) {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [form, setForm] = useState(emptyAddress);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const saved = await onAddAddress(form);
        if (saved) {
            setForm(emptyAddress);
            setIsFormOpen(false);
        }
    };

    return (
        <section className="checkout-card" aria-labelledby="delivery-address-title">
            <div className="checkout-section-heading">
                <div>
                    <p className="checkout-section-eyebrow">Where to deliver</p>
                    <h2 id="delivery-address-title">Delivery address</h2>
                </div>
                {addresses.length > 0 && canAddAddress && (
                    <button
                        className="checkout-text-button"
                        type="button"
                        onClick={() => setIsFormOpen((open) => !open)}
                    >
                        {isFormOpen ? "Cancel" : "Add address"}
                    </button>
                )}
            </div>

            {isLoading ? (
                <p className="checkout-inline-state">Loading saved addresses...</p>
            ) : loadError ? (
                <div className="checkout-inline-error" role="alert">
                    <p>{loadError}</p>
                    <button type="button" onClick={onRetry}>
                        Try again
                    </button>
                    {!canAddAddress && <Link href="/login">Sign in</Link>}
                </div>
            ) : addresses.length === 0 ? (
                <div className="checkout-no-address">
                    <i className="bi bi-geo-alt" aria-hidden="true" />
                    <div>
                        <h3>No saved delivery address</h3>
                        <p>Add an address to continue with checkout.</p>
                    </div>
                    {canAddAddress && (
                        <button
                            type="button"
                            onClick={() => setIsFormOpen(true)}
                        >
                            Add delivery address
                        </button>
                    )}
                </div>
            ) : (
                <div className="checkout-address-list">
                    {addresses.map((address) => (
                        <label
                            className={`checkout-address-option${
                                String(address._id) === String(selectedAddressId)
                                    ? " is-selected"
                                    : ""
                            }`}
                            key={address._id}
                        >
                            <input
                                type="radio"
                                name="deliveryAddress"
                                value={address._id}
                                checked={
                                    String(address._id) ===
                                    String(selectedAddressId)
                                }
                                onChange={() =>
                                    onSelectAddress(String(address._id))
                                }
                            />
                            <span className="checkout-radio-indicator" />
                            <span className="checkout-address-content">
                                <span className="checkout-address-title">
                                    {address.addressType || "Address"}
                                    {address.isDefault && (
                                        <span className="checkout-default-badge">
                                            Default
                                        </span>
                                    )}
                                </span>
                                <strong>{address.fullName}</strong>
                                <span>
                                    {address.houseNo}, {address.street}
                                    {address.landmark ? `, ${address.landmark}` : ""}
                                </span>
                                <span>
                                    {address.area}, {address.city}, {address.state}{" "}
                                    {address.pincode}
                                </span>
                                <span>
                                    {address.country} · {address.phoneNumber}
                                </span>
                            </span>
                        </label>
                    ))}
                </div>
            )}

            {!canAddAddress && !isLoading && !loadError && (
                <p className="checkout-address-auth-note">
                    Sign in to load or save delivery addresses.
                </p>
            )}

            {isFormOpen && canAddAddress && (
                <form
                    className="checkout-address-form"
                    onSubmit={handleSubmit}
                >
                    <h3>Add a delivery address</h3>
                    <div className="checkout-address-form-grid">
                        {addressFields.map((field) => (
                            <label
                                className="checkout-form-field"
                                key={field.name}
                            >
                                <span>
                                    {field.label}
                                    {field.required && " *"}
                                </span>
                                <input
                                    name={field.name}
                                    type={field.type || "text"}
                                    value={form[field.name]}
                                    onChange={handleChange}
                                    required={field.required}
                                    maxLength={field.maxLength}
                                    autoComplete={field.autoComplete}
                                />
                            </label>
                        ))}
                        <label className="checkout-form-field">
                            <span>Address type</span>
                            <select
                                name="addressType"
                                value={form.addressType}
                                onChange={handleChange}
                            >
                                <option value="Home">Home</option>
                                <option value="Work">Work</option>
                                <option value="Other">Other</option>
                            </select>
                        </label>
                    </div>
                    <button
                        className="checkout-save-address"
                        type="submit"
                        disabled={isSaving}
                    >
                        {isSaving ? "Saving address..." : "Save address"}
                    </button>
                </form>
            )}
        </section>
    );
}

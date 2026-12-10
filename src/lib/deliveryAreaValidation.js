const areaTextFields = {
    areaName: { label: "Area name", maxLength: 100 },
    pincode: { label: "PIN code", maxLength: 6 },
    city: { label: "City", maxLength: 100 },
    state: { label: "State", maxLength: 100 },
    country: { label: "Country", maxLength: 100 },
    description: { label: "Description", maxLength: 500 },
};

const requiredAreaFields = ["areaName", "pincode", "city", "state"];

const readAmount = (value, label, minimum = 0) => {
    if (
        value === null ||
        value === undefined ||
        (typeof value === "string" && value.trim() === "")
    ) {
        return { error: `${label} is required.` };
    }

    const amount = Number(value);
    if (!Number.isFinite(amount) || amount < minimum) {
        return { error: `${label} must be a valid number of at least ${minimum}.` };
    }

    return { value: amount };
};

export const validateDeliveryArea = (input, { partial = false } = {}) => {
    if (!input || typeof input !== "object" || Array.isArray(input)) {
        return { error: "Invalid delivery area data." };
    }

    const data = {};
    for (const [field, rules] of Object.entries(areaTextFields)) {
        if (partial && !Object.hasOwn(input, field)) continue;

        const rawValue =
            input[field] === undefined && field === "country"
                ? "India"
                : input[field] === undefined && field === "description"
                    ? ""
                : input[field];
        if (typeof rawValue !== "string") {
            return { error: `${rules.label} must be text.` };
        }

        const value = rawValue.trim();
        if (
            (requiredAreaFields.includes(field) && !value) ||
            value.length > rules.maxLength
        ) {
            return {
                error: requiredAreaFields.includes(field) && !value
                    ? `${rules.label} is required.`
                    : `${rules.label} must be at most ${rules.maxLength} characters.`,
            };
        }

        if (field === "pincode" && !/^\d{6}$/.test(value)) {
            return { error: "PIN code must contain exactly 6 digits." };
        }
        data[field] = value;
    }

    const numericFields = [
        ["deliveryCharge", "Delivery charge", 0, 40],
        ["estimatedDeliveryTime", "Estimated delivery time", 1, 45],
        ["minimumOrderAmount", "Minimum order amount", 0, 0],
    ];

    for (const [field, label, minimum, defaultValue] of numericFields) {
        if (partial && !Object.hasOwn(input, field)) continue;
        const result = readAmount(
            input[field] === undefined ? defaultValue : input[field],
            label,
            minimum
        );
        if (result.error) return result;
        data[field] = result.value;
    }

    if (!partial || Object.hasOwn(input, "freeDeliveryAbove")) {
        const value = input.freeDeliveryAbove;
        if (value === null || value === undefined || value === "") {
            data.freeDeliveryAbove = null;
        } else {
            const result = readAmount(
                value,
                "Free delivery threshold",
                0
            );
            if (result.error) return result;
            data.freeDeliveryAbove = result.value;
        }
    }

    if (!partial || Object.hasOwn(input, "isActive")) {
        const value =
            input.isActive === undefined ? true : input.isActive;
        if (typeof value !== "boolean") {
            return { error: "Area status must be active or inactive." };
        }
        data.isActive = value;
    }

    if (!partial || Object.hasOwn(input, "description")) {
        const value =
            input.description === undefined ? "" : input.description;
        if (typeof value !== "string") {
            return { error: "Description must be text." };
        }
        const description = value.trim();
        if (description.length > areaTextFields.description.maxLength) {
            return { error: "Description must be at most 500 characters." };
        }
        data.description = description;
    }

    if (partial && Object.keys(data).length === 0) {
        return { error: "Provide at least one delivery area field to update." };
    }

    return { data };
};

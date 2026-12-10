export const calculateDeliveryPricing = (deliveryCheck, subtotal) => {
    const normalizedSubtotal = Math.max(0, Number(subtotal) || 0);
    const area = deliveryCheck?.isAvailable
        ? deliveryCheck.deliveryArea
        : null;

    if (!area) {
        return {
            isAvailable: false,
            deliveryCharge: null,
            grandTotal: normalizedSubtotal,
            minimumOrderAmount: 0,
            minimumOrderMet: false,
            minimumOrderRemaining: 0,
            freeDeliveryAbove: null,
            freeDeliveryEligible: false,
            estimatedDeliveryTime: null,
        };
    }

    const minimumOrderAmount = Math.max(
        0,
        Number(area.minimumOrderAmount) || 0
    );
    const hasFreeDeliveryThreshold =
        area.freeDeliveryAbove !== null &&
        area.freeDeliveryAbove !== undefined;
    const freeDeliveryAbove = hasFreeDeliveryThreshold
        ? Math.max(0, Number(area.freeDeliveryAbove) || 0)
        : null;
    const freeDeliveryEligible =
        freeDeliveryAbove !== null &&
        normalizedSubtotal >= freeDeliveryAbove;
    const deliveryCharge = freeDeliveryEligible
        ? 0
        : Math.max(0, Number(area.deliveryCharge) || 0);
    const minimumOrderMet = normalizedSubtotal >= minimumOrderAmount;

    return {
        isAvailable: true,
        deliveryCharge,
        grandTotal: normalizedSubtotal + deliveryCharge,
        minimumOrderAmount,
        minimumOrderMet,
        minimumOrderRemaining: Math.max(
            0,
            minimumOrderAmount - normalizedSubtotal
        ),
        freeDeliveryAbove,
        freeDeliveryEligible,
        estimatedDeliveryTime: Number(area.estimatedDeliveryTime) || 0,
    };
};

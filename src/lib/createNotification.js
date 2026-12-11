import mongoose from "mongoose";
import Notification from "@/lib/model/notification";

const notificationTypes = new Set([
    "order",
    "payment",
    "delivery",
    "cancellation",
    "general",
]);

export const createNotification = async ({
    userId,
    orderId = null,
    title,
    message,
    type,
    eventKey,
}) => {
    if (!mongoose.Types.ObjectId.isValid(String(userId))) {
        throw new Error("A valid notification user is required.");
    }
    if (orderId && !mongoose.Types.ObjectId.isValid(String(orderId))) {
        throw new Error("A valid notification order is required.");
    }
    if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof message !== "string" ||
        !message.trim() ||
        !notificationTypes.has(type)
    ) {
        throw new Error("Invalid notification details.");
    }

    const safeEventKey =
        typeof eventKey === "string" && eventKey.trim()
            ? eventKey.trim()
            : null;
    const data = {
        user: userId,
        order: orderId || null,
        title: title.trim(),
        message: message.trim(),
        type,
        eventKey: safeEventKey,
    };

    if (!safeEventKey) {
        return Notification.create(data);
    }

    return Notification.findOneAndUpdate(
        { eventKey: safeEventKey },
        { $setOnInsert: data },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
};

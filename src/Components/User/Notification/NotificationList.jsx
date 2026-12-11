"use client";

import Link from "next/link";

const icons = {
    order: "bi-bag-check",
    payment: "bi-credit-card",
    delivery: "bi-truck",
    cancellation: "bi-x-circle",
    general: "bi-bell",
};

const formatDate = (value) =>
    value
        ? new Date(value).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        })
        : "Recently";

export default function NotificationList({
    notifications,
    isLoading,
    onRead,
    onReadAll,
}) {
    return (
        <div className="user-notification-panel">
            <div className="user-notification-panel-header">
                <strong>Notifications</strong>
                {notifications.some((item) => !item.isRead) && (
                    <button type="button" onClick={onReadAll}>
                        Mark all read
                    </button>
                )}
            </div>

            {isLoading ? (
                <div className="user-notification-empty">Loading notifications...</div>
            ) : notifications.length === 0 ? (
                <div className="user-notification-empty">
                    <i className="bi bi-bell" aria-hidden="true" />
                    <strong>No notifications</strong>
                    <span>Order and payment updates will appear here.</span>
                </div>
            ) : (
                <div className="user-notification-list">
                    {notifications.map((item) => {
                        const content = (
                            <>
                                <span className={`user-notification-icon is-${item.type}`}>
                                    <i
                                        className={`bi ${icons[item.type] || icons.general}`}
                                        aria-hidden="true"
                                    />
                                </span>
                                <span className="user-notification-copy">
                                    <strong>{item.title}</strong>
                                    <span>{item.message}</span>
                                    <small>{formatDate(item.createdAt)}</small>
                                </span>
                            </>
                        );

                        return item.order ? (
                            <Link
                                href="/user/orders"
                                className={`user-notification-item${item.isRead ? "" : " is-unread"}`}
                                key={item._id}
                                onClick={() => !item.isRead && onRead(item._id)}
                            >
                                {content}
                            </Link>
                        ) : (
                            <button
                                type="button"
                                className={`user-notification-item${item.isRead ? "" : " is-unread"}`}
                                key={item._id}
                                onClick={() => !item.isRead && onRead(item._id)}
                            >
                                {content}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

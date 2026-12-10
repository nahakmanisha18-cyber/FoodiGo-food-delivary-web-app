"use client";

import "./Feedback.css";

export default function FeedbackToast({ type, message, onDismiss }) {
    const isError = type === "error";

    return (
        <div
            className={`feedback-toast is-${type}`}
            role={isError ? "alert" : "status"}
        >
            <span className="feedback-toast-icon" aria-hidden="true">
                <i className={`bi ${isError ? "bi-exclamation-circle-fill" : "bi-check-circle-fill"}`} />
            </span>
            <p>{message}</p>
            <button type="button" onClick={onDismiss} aria-label="Dismiss notification">
                <i className="bi bi-x" aria-hidden="true" />
            </button>
        </div>
    );
}

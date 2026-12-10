"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import FeedbackToast from "./FeedbackToast";
import "./Feedback.css";

const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
    const [toast, setToast] = useState(null);

    const showToast = useCallback((type, message) => {
        setToast({ type, message, id: Date.now() });
    }, []);

    const showError = useCallback(
        (message) => showToast("error", message),
        [showToast]
    );
    const showSuccess = useCallback(
        (message) => showToast("success", message),
        [showToast]
    );
    const dismissToast = useCallback(() => setToast(null), []);

    useEffect(() => {
        if (!toast) return undefined;
        const timeout = window.setTimeout(dismissToast, 4500);
        return () => window.clearTimeout(timeout);
    }, [toast, dismissToast]);

    return (
        <FeedbackContext.Provider value={{ showError, showSuccess }}>
            {children}
            {toast && (
                <div className="feedback-toast-region" aria-live="polite" aria-atomic="true">
                    <FeedbackToast
                        key={toast.id}
                        type={toast.type}
                        message={toast.message}
                        onDismiss={dismissToast}
                    />
                </div>
            )}
        </FeedbackContext.Provider>
    );
}

export function useFeedback() {
    const context = useContext(FeedbackContext);
    if (!context) {
        throw new Error("useFeedback must be used within a FeedbackProvider.");
    }

    return context;
}

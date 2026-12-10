"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import {
    getAdminProfile,
    updateAdminPassword,
} from "@/redux/action/adminAction";
import "./Profile.css";

const formatDate = (value) => {
    if (!value) return "Not provided";
    const date = new Date(value);
    return Number.isNaN(date.getTime())
        ? "Not provided"
        : date.toLocaleDateString(undefined, {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
};

export default function Profile() {
    const dispatch = useDispatch();
    const { profile, isFetchingProfile, isUpdatingPassword } = useSelector(
        (state) => state.adminstore
    );
    const { showError, showSuccess } = useFeedback();
    const user = profile || {};
    const [imageFailed, setImageFailed] = useState(false);
    const [activeDialog, setActiveDialog] = useState(null);
    const isSaving = isUpdatingPassword;
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });
    const isActive = user.isActive !== false && !user.isBlocked;
    const authMethod =
        user.authProvider === "google" ? "Google" : "Email and password";

    useEffect(() => {
        dispatch(getAdminProfile())
            .unwrap()
            .catch((error) => {
                showError(error || "Failed to get admin profile.");
            });
    }, [dispatch, showError]);

    useEffect(() => {
        setImageFailed(false);
    }, [user.profileImage]);

    const closeDialog = () => {
        if (isSaving) return;
        setActiveDialog(null);
        setPasswordForm({
            currentPassword: "",
            newPassword: "",
            confirmPassword: "",
        });
    };

    const handlePasswordSubmit = async (event) => {
        event.preventDefault();
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            showError("New password and confirmation do not match.");
            return;
        }
        if (passwordForm.newPassword.length < 8) {
            showError("New password must be at least 8 characters long.");
            return;
        }

        try {
            const response = await dispatch(
                updateAdminPassword({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                })
            ).unwrap();
            showSuccess(response.message || "Password changed successfully.");
            setActiveDialog(null);
            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
        } catch (error) {
            showError(error || "Failed to change password.");
        }
    };

    return (
        <section className="admin-profile-page" aria-busy={isFetchingProfile}>
            <div className="admin-profile-heading">
                <div>
                    <h1>My Profile</h1>
                    <p className="admin-profile-intro">
                        Your personal information and administrator account details.
                    </p>
                </div>
                <span className={`admin-profile-active${isActive ? "" : " is-inactive"}`}>
                    <span aria-hidden="true" />
                    {isActive ? "Active" : "Inactive"}
                </span>
            </div>

            {isFetchingProfile && !profile ? (
                <LoadingOverlay isOpen message="Loading..." />
            ) : (
                <div className="admin-profile-card">
                    <section className="admin-profile-identity" aria-label="Profile summary">
                        <div className="admin-profile-avatar">
                            {user.profileImageSource &&
                            user.profileImage &&
                            !imageFailed ? (
                                <img
                                    src={user.profileImage}
                                    alt={`${user.name}'s profile`}
                                    onError={() => setImageFailed(true)}
                                />
                            ) : (
                                <i className="bi bi-person-fill" aria-hidden="true" />
                            )}
                        </div>
                        <div className="admin-profile-identity-info">
                            <h2>{user.name || "Admin"}</h2>
                            <p>{user.email || "Email not available"}</p>
                            <span className="admin-profile-role">
                                <i className="bi bi-shield-check" aria-hidden="true" />
                                Administrator
                            </span>
                        </div>
                    </section>

                    <section className="admin-profile-section">
                        <div className="admin-profile-section-heading">
                            <span className="admin-profile-section-icon" aria-hidden="true">
                                <i className="bi bi-person-lines-fill" />
                            </span>
                            <div>
                                <h2>Personal information</h2>
                                <p>Your profile details associated with this account.</p>
                            </div>
                        </div>
                        <dl className="admin-profile-details">
                            <div>
                                <dt>Full name</dt>
                                <dd>{user.name || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Phone number</dt>
                                <dd>{user.phoneNumber || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Email address</dt>
                                <dd>{user.email || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Gender</dt>
                                <dd>{user.gender || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Date of birth</dt>
                                <dd>{formatDate(user.dateOfBirth)}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="admin-profile-section">
                        <div className="admin-profile-section-heading">
                            <span className="admin-profile-section-icon" aria-hidden="true">
                                <i className="bi bi-shield-lock" />
                            </span>
                            <div>
                                <h2>Account information</h2>
                                <p>Security and account activity details.</p>
                            </div>
                        </div>
                        <dl className="admin-profile-account">
                            <div>
                                <dt>Account role</dt>
                                <dd>Administrator</dd>
                            </div>
                            <div>
                                <dt>Email verification</dt>
                                <dd>
                                    <span
                                        className={`admin-profile-verification${user.isEmailVerified ? " is-verified" : ""}`}
                                    >
                                        <i
                                            className={`bi ${user.isEmailVerified ? "bi-patch-check-fill" : "bi-exclamation-circle"}`}
                                            aria-hidden="true"
                                        />
                                        {user.isEmailVerified ? "Verified" : "Not verified"}
                                    </span>
                                </dd>
                            </div>
                            <div>
                                <dt>Sign-in method</dt>
                                <dd>{authMethod}</dd>
                            </div>
                            <div>
                                <dt>Last login</dt>
                                <dd>{formatDate(user.lastLogin)}</dd>
                            </div>
                            <div>
                                <dt>Member since</dt>
                                <dd>{formatDate(user.createdAt)}</dd>
                            </div>
                        </dl>
                    </section>

                    <footer className="admin-profile-actions">
                        <Link
                            className="admin-profile-action-button"
                            href="/admin/profile/form"
                        >
                                <i className="fa-solid fa-pen-to-square"></i>
                            Edit Profile
                        </Link>
                        <button
                            className="admin-profile-action-button is-password"
                            type="button"
                            onClick={() => setActiveDialog("password")}
                        >
                                <i className="fa-solid fa-lock"></i>
                            Change Password
                        </button>
                    </footer>
                </div>
            )}

            {activeDialog === "password" && (
                <div
                    className="admin-profile-dialog-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeDialog();
                    }}
                >
                    <section
                        className="admin-profile-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="admin-profile-password-title"
                    >
                        <h2 id="admin-profile-password-title">Change password</h2>
                        {!user.hasPassword ? (
                            <>
                                <p className="admin-profile-dialog-intro">
                                    This account uses Google sign-in and does not have a
                                    FoodiGo password. Manage its password through Google.
                                </p>
                                <div className="admin-profile-dialog-actions">
                                    <button
                                        className="admin-profile-save-button"
                                        type="button"
                                        onClick={closeDialog}
                                    >
                                        Got it
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p className="admin-profile-dialog-intro">
                                    Confirm your current password before choosing a new one.
                                </p>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="admin-profile-form-grid is-one-column">
                                        <label className="admin-profile-field">
                                            <span>Current password</span>
                                            <input
                                                type="password"
                                                autoComplete="current-password"
                                                value={passwordForm.currentPassword}
                                                onChange={(event) =>
                                                    setPasswordForm((current) => ({
                                                        ...current,
                                                        currentPassword: event.target.value,
                                                    }))
                                                }
                                                required
                                            />
                                        </label>
                                        <label className="admin-profile-field">
                                            <span>New password</span>
                                            <input
                                                type="password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                value={passwordForm.newPassword}
                                                onChange={(event) =>
                                                    setPasswordForm((current) => ({
                                                        ...current,
                                                        newPassword: event.target.value,
                                                    }))
                                                }
                                                required
                                            />
                                        </label>
                                        <label className="admin-profile-field">
                                            <span>Confirm new password</span>
                                            <input
                                                type="password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                value={passwordForm.confirmPassword}
                                                onChange={(event) =>
                                                    setPasswordForm((current) => ({
                                                        ...current,
                                                        confirmPassword: event.target.value,
                                                    }))
                                                }
                                                required
                                            />
                                        </label>
                                    </div>
                                    <div className="admin-profile-dialog-actions">
                                        <button
                                            className="admin-profile-cancel-button"
                                            type="button"
                                            onClick={closeDialog}
                                            disabled={isSaving}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="admin-profile-save-button"
                                            type="submit"
                                            disabled={isSaving}
                                        >
                                            {isSaving ? "Updating..." : "Update password"}
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </section>
                </div>
            )}
        </section>
    );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import {
    getUserProfile,
    updateUserPassword,
} from "@/redux/action/userProfileAction";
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
    const { profile, isFetching, isUpdatingPassword, status } = useSelector(
        (state) => state.userProfilestore
    );
    const { showError, showSuccess } = useFeedback();
    const [imageFailed, setImageFailed] = useState(false);
    const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
    });

    useEffect(() => {
        dispatch(getUserProfile())
            .unwrap()
            .catch((error) => showError(error || "Failed to load your profile."));
    }, [dispatch, showError]);

    useEffect(() => {
        setImageFailed(false);
    }, [profile?.profileImage]);

    const authMethod =
        profile?.authProvider === "google" ? "Google" : "Email and password";

    const closePasswordDialog = () => {
        if (isUpdatingPassword) return;
        setPasswordDialogOpen(false);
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

        if (
            passwordForm.newPassword.length < 8 ||
            passwordForm.newPassword.length > 72
        ) {
            showError("New password must be 8–72 characters long.");
            return;
        }

        try {
            const response = await dispatch(
                updateUserPassword({
                    currentPassword: passwordForm.currentPassword,
                    newPassword: passwordForm.newPassword,
                    confirmPassword: passwordForm.confirmPassword,
                })
            ).unwrap();
            setPasswordDialogOpen(false);
            setPasswordForm({
                currentPassword: "",
                newPassword: "",
                confirmPassword: "",
            });
            dispatch(getUserProfile());
            showSuccess(
                response.message ||
                    (profile?.hasPassword
                        ? "Password changed successfully."
                        : "Password created successfully.")
            );
        } catch (error) {
            showError(error || "Failed to change password.");
        }
    };

    return (
        <section className="user-profile-page" aria-busy={isFetching}>
            <div className="user-profile-heading">
                <div>
                    <p className="user-profile-eyebrow">Account</p>
                    <h1>My Profile</h1>
                    <p className="user-profile-intro">
                        View and manage your personal account information.
                    </p>
                </div>
                {profile && (
                    <Link className="user-profile-edit-button" href="/user/profile/form">
                        <i className="bi bi-pencil-square" aria-hidden="true" />
                        Edit profile
                    </Link>
                )}
            </div>

            {isFetching && !profile ? (
                <LoadingOverlay isOpen message="Loading your profile..." />
            ) : profile ? (
                <div className="user-profile-card">
                    <section className="user-profile-identity" aria-label="Profile summary">
                        <div className="user-profile-avatar">
                            {profile.profileImageSource &&
                            profile.profileImage &&
                            !imageFailed ? (
                                <img
                                    src={profile.profileImage}
                                    alt={`${profile.name}'s profile`}
                                    onError={() => setImageFailed(true)}
                                />
                            ) : (
                                <i className="bi bi-person-fill" aria-hidden="true" />
                            )}
                        </div>
                        <div className="user-profile-identity-info">
                            <h2>{profile.name || "User"}</h2>
                            <p>{profile.email || "Email not available"}</p>
                            <span className="user-profile-role">
                                <i className="bi bi-person-check" aria-hidden="true" />
                                Customer
                            </span>
                        </div>
                    </section>

                    <section className="user-profile-section">
                        <div className="user-profile-section-heading">
                            <span className="user-profile-section-icon" aria-hidden="true">
                                <i className="bi bi-person-lines-fill" />
                            </span>
                            <div>
                                <h2>Personal information</h2>
                                <p>Your profile details associated with this account.</p>
                            </div>
                        </div>
                        <dl className="user-profile-details">
                            <div>
                                <dt>Full name</dt>
                                <dd>{profile.name || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Phone number</dt>
                                <dd>{profile.phoneNumber || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Email address</dt>
                                <dd>{profile.email || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Gender</dt>
                                <dd>{profile.gender || "Not provided"}</dd>
                            </div>
                            <div>
                                <dt>Date of birth</dt>
                                <dd>{formatDate(profile.dateOfBirth)}</dd>
                            </div>
                        </dl>
                    </section>

                    <section className="user-profile-section">
                        <div className="user-profile-section-heading">
                            <span className="user-profile-section-icon" aria-hidden="true">
                                <i className="bi bi-shield-lock" />
                            </span>
                            <div>
                                <h2>Account information</h2>
                                <p>Sign-in and account activity details.</p>
                            </div>
                        </div>
                        <dl className="user-profile-details">
                            <div>
                                <dt>Account type</dt>
                                <dd>Customer</dd>
                            </div>
                            <div>
                                <dt>Email verification</dt>
                                <dd>
                                    {profile.isEmailVerified ? "Verified" : "Not verified"}
                                </dd>
                            </div>
                            <div>
                                <dt>Sign-in method</dt>
                                <dd>{authMethod}</dd>
                            </div>
                            <div>
                                <dt>Last login</dt>
                                <dd>{formatDate(profile.lastLogin)}</dd>
                            </div>
                            <div>
                                <dt>Member since</dt>
                                <dd>{formatDate(profile.createdAt)}</dd>
                            </div>
                        </dl>
                        <div className="user-profile-password-action">
                            <button
                                className="user-profile-edit-button"
                                type="button"
                                onClick={() => setPasswordDialogOpen(true)}
                            >
                                <i className="bi bi-lock" aria-hidden="true" />
                                {profile.hasPassword ? "Change password" : "Create password"}
                            </button>
                        </div>
                    </section>
                </div>
            ) : (
                <div className="user-profile-empty" role="alert">
                    <p>
                        {status === "failed"
                            ? "Your profile could not be loaded."
                            : "No profile information is available."}
                    </p>
                    <button
                        type="button"
                        onClick={() =>
                            dispatch(getUserProfile())
                                .unwrap()
                                .catch((error) =>
                                    showError(error || "Failed to load your profile.")
                                )
                        }
                    >
                        Try again
                    </button>
                </div>
            )}
            {passwordDialogOpen && profile && (
                <div
                    className="user-profile-dialog-backdrop"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            closePasswordDialog();
                        }
                    }}
                >
                    <section
                        className="user-profile-dialog"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="user-profile-password-title"
                    >
                        <h2 id="user-profile-password-title">
                            {profile.hasPassword ? "Change password" : "Create password"}
                        </h2>
                        {!profile.hasPassword ? (
                            <>
                                <p className="user-profile-dialog-intro">
                                    Create a FoodiGo password so you can also sign in with
                                    your email and password.
                                </p>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="user-profile-form-grid is-one-column">
                                        <label className="user-profile-field">
                                            <span>New password</span>
                                            <input
                                                type="password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                maxLength={72}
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
                                        <label className="user-profile-field">
                                            <span>Confirm new password</span>
                                            <input
                                                type="password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                maxLength={72}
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
                                    <div className="user-profile-dialog-actions">
                                        <button
                                            className="user-profile-cancel-button"
                                            type="button"
                                            onClick={closePasswordDialog}
                                            disabled={isUpdatingPassword}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="user-profile-save-button"
                                            type="submit"
                                            disabled={isUpdatingPassword}
                                        >
                                            {isUpdatingPassword
                                                ? "Updating..."
                                                : "Create password"}
                                        </button>
                                    </div>
                                </form>
                            </>
                        ) : (
                            <>
                                <p className="user-profile-dialog-intro">
                                    Confirm your current password before choosing a new one.
                                </p>
                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="user-profile-form-grid is-one-column">
                                        <label className="user-profile-field">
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
                                        <label className="user-profile-field">
                                            <span>New password</span>
                                            <input
                                                type="password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                maxLength={72}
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
                                        <label className="user-profile-field">
                                            <span>Confirm new password</span>
                                            <input
                                                type="password"
                                                autoComplete="new-password"
                                                minLength={8}
                                                maxLength={72}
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
                                    <div className="user-profile-dialog-actions">
                                        <button
                                            className="user-profile-cancel-button"
                                            type="button"
                                            onClick={closePasswordDialog}
                                            disabled={isUpdatingPassword}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            className="user-profile-save-button"
                                            type="submit"
                                            disabled={isUpdatingPassword}
                                        >
                                            {isUpdatingPassword
                                                ? "Updating..."
                                                : "Update password"}
                                        </button>
                                    </div>
                                </form>
                            </>
                        )}
                    </section>
                </div>
            )}
            <LoadingOverlay
                isOpen={isUpdatingPassword}
                message="Updating password..."
            />
        </section>
    );
}
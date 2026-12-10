"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { imageUpload } from "@/service/imageUpload";
import {
    getUserProfile,
    updateUserProfile,
} from "@/redux/action/userProfileAction";
import "./Profile.css";

const emptyUser = {};

const getFormValues = (user) => ({
    fullName: user.name || "",
    phoneNumber: user.phoneNumber || "",
    gender: user.gender || "Other",
    dateOfBirth: user.dateOfBirth?.slice(0, 10) || "",
});

export default function ProfileUpdate() {
    const dispatch = useDispatch();
    const router = useRouter();
    const { profile, isFetching, isUpdating } = useSelector(
        (state) => state.userProfilestore
    );
    const { showError, showSuccess } = useFeedback();
    const user = profile || emptyUser;
    const [form, setForm] = useState(() => getFormValues(user));
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(user.profileImage || "");
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (!profile) {
            dispatch(getUserProfile())
                .unwrap()
                .catch((error) =>
                    showError(error || "Failed to load your profile.")
                );
        }
    }, [dispatch, profile, showError]);

    useEffect(() => {
        setForm(getFormValues(user));
        setImagePreview(user.profileImage || "");
    }, [user]);

    useEffect(() => {
        if (!imagePreview || !imagePreview.startsWith("blob:")) return undefined;
        return () => URL.revokeObjectURL(imagePreview);
    }, [imagePreview]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((current) => ({ ...current, [name]: value }));
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0] || null;
        if (file && !file.type.startsWith("image/")) {
            showError("Please select a valid image file.");
            event.target.value = "";
            return;
        }

        setImageFile(file);
        setImagePreview(file ? URL.createObjectURL(file) : user.profileImage || "");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsUploading(Boolean(imageFile));

        try {
            const profileImage = imageFile
                ? await imageUpload(imageFile)
                : user.profileImage || "";
            setIsUploading(false);
            await dispatch(
                updateUserProfile({
                    id: user.id,
                    profileData: {
                        ...form,
                        profileImage,
                        profileImageChanged: Boolean(imageFile),
                    },
                })
            ).unwrap();

            setImageFile(null);
            showSuccess("Profile updated successfully.");
            router.push("/user/profile");
        } catch (error) {
            showError(error || "Failed to update your profile.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <section className="user-profile-page" aria-busy={isFetching}>
            <div className="user-profile-heading">
                <div>
                    <p className="user-profile-eyebrow">Account</p>
                    <h1>Edit profile</h1>
                    <p className="user-profile-intro">
                        Update your personal details and profile photo.
                    </p>
                </div>
                <Link className="user-profile-edit-button" href="/user/profile">
                    Back to profile
                </Link>
            </div>

            {isFetching && !profile ? (
                <LoadingOverlay isOpen message="Loading your profile..." />
            ) : profile ? (
                <form className="user-profile-edit-card" onSubmit={handleSubmit}>
                    <div className="user-profile-identity user-profile-edit-identity">
                        <div className="user-profile-avatar user-profile-edit-avatar">
                            {imagePreview ? (
                                <img src={imagePreview} alt="Profile photo preview" />
                            ) : (
                                <i className="bi bi-person-fill" aria-hidden="true" />
                            )}
                        </div>
                        <div className="user-profile-identity-info">
                            <h2>{user.name || "User"}</h2>
                            <p>{user.email}</p>
                        </div>
                    </div>

                    <div className="user-profile-form-grid">
                        <label className="user-profile-field">
                            <span>Full name</span>
                            <input
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                maxLength={100}
                                minLength={3}
                                required
                            />
                        </label>
                        <label className="user-profile-field">
                            <span>Email address</span>
                            <input value={user.email || ""} readOnly />
                            <small>Email address cannot be changed here.</small>
                        </label>
                        <label className="user-profile-field">
                            <span>Phone number</span>
                            <input
                                name="phoneNumber"
                                type="tel"
                                value={form.phoneNumber}
                                onChange={handleChange}
                                maxLength={30}
                            />
                        </label>
                        <label className="user-profile-field">
                            <span>Gender</span>
                            <select
                                name="gender"
                                value={form.gender}
                                onChange={handleChange}
                            >
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </label>
                        <label className="user-profile-field">
                            <span>Date of birth</span>
                            <input
                                name="dateOfBirth"
                                type="date"
                                value={form.dateOfBirth}
                                onChange={handleChange}
                                max={new Date().toISOString().slice(0, 10)}
                            />
                        </label>
                        <label className="user-profile-field">
                            <span>Profile photo</span>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                            />
                            <small>Choose a new image to replace the current photo.</small>
                        </label>
                    </div>

                    <div className="user-profile-edit-actions">
                        <Link className="user-profile-cancel-button" href="/user/profile">
                            Cancel
                        </Link>
                        <button
                            className="user-profile-save-button"
                            type="submit"
                            disabled={isUpdating || isUploading || isFetching}
                        >
                            {isUploading
                                ? "Uploading photo..."
                                : isUpdating
                                    ? "Saving..."
                                    : "Save changes"}
                        </button>
                    </div>
                </form>
            ) : (
                <div className="user-profile-empty" role="alert">
                    <p>Your profile could not be loaded.</p>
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

            <LoadingOverlay
                isOpen={isUploading || isUpdating}
                message={isUploading ? "Uploading profile photo..." : "Saving profile..."}
            />
        </section>
    );
}
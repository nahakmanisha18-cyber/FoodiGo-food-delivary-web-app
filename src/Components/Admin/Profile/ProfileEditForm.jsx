"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { imageUpload } from "@/service/imageUpload";
import {
    getAdminProfile,
    updateAdminProfile,
} from "@/redux/action/adminAction";
import "./Profile.css";

const getFormValues = (user) => ({
    fullName: user.name || "",
    phoneNumber: user.phoneNumber || "",
    gender: user.gender || "Other",
    dateOfBirth: user.dateOfBirth?.slice(0, 10) || "",
});

export default function ProfileEditForm() {
    const dispatch = useDispatch();
    const router = useRouter();
    const { profile, isFetchingProfile, isUpdatingProfile } = useSelector(
        (state) => state.adminstore
    );
    const { showError, showSuccess } = useFeedback();
    const user = profile || {};
    const [form, setForm] = useState(() => getFormValues(user));
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(user.profileImage || "");
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (!profile) {
            dispatch(getAdminProfile())
                .unwrap()
                .catch((error) =>
                    showError(error || "Failed to load admin profile.")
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
        setIsUploading(true);

        try {
            const profileImage = imageFile
                ? await imageUpload(imageFile)
                : user.profileImage || "";
            const response = await dispatch(
                updateAdminProfile({
                    ...form,
                    profileImage,
                    profileImageChanged: Boolean(imageFile),
                })
            ).unwrap();

            setImageFile(null);
            showSuccess("Profile updated successfully.");
            router.push("/admin/profile");
        } catch (error) {
            showError(error || "Failed to update profile.");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <section className="admin-profile-edit-page" aria-busy={isFetchingProfile}>
            <div className="admin-profile-heading">
                <div>
                    <h1>Edit Profile</h1>
                    <p className="admin-profile-intro">
                        Update your personal details and profile photo.
                    </p>
                </div>
                <Link
                    className="admin-profile-cancel-button"
                    href="/admin/profile"
                >
                    Back to profile
                </Link>
            </div>

            <form className="admin-profile-edit-card" onSubmit={handleSubmit}>
                <div className="admin-profile-edit-card-heading">
                    <div className="admin-profile-avatar admin-profile-edit-avatar">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Profile photo preview" />
                        ) : (
                                <i className="bi bi-person-fill" aria-hidden="true" />
                        )}
                    </div>
                    <div>
                        <h2>{user.name || "Admin"}</h2>
                        <p>{user.email}</p>
                    </div>
                </div>

                <div className="admin-profile-form-grid">
                    <label className="admin-profile-field">
                        <span>Full name</span>
                        <input
                            name="fullName"
                            value={form.fullName}
                            onChange={handleChange}
                            maxLength={100}
                            required
                        />
                    </label>
                    <label className="admin-profile-field">
                        <span>Email address</span>
                        <input value={user.email || ""} readOnly />
                        <small>Email address cannot be changed here.</small>
                    </label>
                    <label className="admin-profile-field">
                        <span>Phone number</span>
                        <input
                            name="phoneNumber"
                            type="tel"
                            value={form.phoneNumber}
                            onChange={handleChange}
                            maxLength={30}
                        />
                    </label>
                    <label className="admin-profile-field">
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
                    <label className="admin-profile-field">
                        <span>Date of birth</span>
                        <input
                            name="dateOfBirth"
                            type="date"
                            value={form.dateOfBirth}
                            onChange={handleChange}
                            max={new Date().toISOString().slice(0, 10)}
                        />
                    </label>
                    <label className="admin-profile-field">
                        <span>Profile photo</span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                        />
                        <small>Choose a new image to replace the current photo.</small>
                    </label>
                </div>

                <div className="admin-profile-edit-actions">
                    <Link
                        className="admin-profile-cancel-button"
                        href="/admin/profile"
                    >
                        Cancel
                    </Link>
                    <button
                        className="admin-profile-save-button"
                        type="submit"
                        disabled={isUpdatingProfile || isUploading || isFetchingProfile}
                    >
                        {isUploading
                            ? "Uploading photo..."
                            : isUpdatingProfile
                                ? "Saving..."
                                : "Save changes"}
                    </button>
                </div>
            </form>

            <LoadingOverlay
                isOpen={isUploading || isUpdatingProfile}
                message={isUploading ? "Uploading profile photo..." : "Saving profile..."}
            />
        </section>
    );
}
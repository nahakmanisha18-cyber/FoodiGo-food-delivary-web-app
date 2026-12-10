"use client";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getErrorMessage = (error, fallback) =>
    error.response?.data?.message || error.message || fallback;

export const getUserProfile = createAsyncThunk(
    "userProfile/get",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/user/profile/get", {
                withCredentials: true,
            });
            return response.data.user;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to get user profile.")
            );
        }
    }
);

export const updateUserProfile = createAsyncThunk(
    "userProfile/update",
    async ({ id, profileData }, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                `/api/user/profile/update/${encodeURIComponent(id)}`,
                profileData,
                { withCredentials: true }
            );
            return response.data.user;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to update user profile.")
            );
        }
    }
);

export const addUserAddress = createAsyncThunk(
    "userProfile/addAddress",
    async ({ id, address }, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                `/api/user/profile/update/${encodeURIComponent(id)}`,
                { address },
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to save delivery address.")
            );
        }
    }
);

export const updateUserPassword = createAsyncThunk(
    "userProfile/updatePassword",
    async (passwordData, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                "/api/user/profile/password",
                passwordData,
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to change password.")
            );
        }
    }
);

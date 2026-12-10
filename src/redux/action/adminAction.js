"use client";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getErrorMessage = (error, fallback) =>
    error.response?.data?.message || error.message || fallback;

export const getAdminDashboard = createAsyncThunk(
    "admin/getAdminDashboard",
    async ({ period = "7d" } = {}, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `/api/admin/dashboard?period=${encodeURIComponent(period)}`,
                { withCredentials: true }
            );
            return response.data.dashboard;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to load dashboard data")
            );
        }
    },
    {
        condition: ({ period = "7d", force = false } = {}, { getState }) => {
            if (force) return true;
            const state = getState().adminstore;
            return !(
                state.dashboardStatus === "loading" &&
                state.dashboardPeriod === period
            );
        },
    }
);

export const getAdminProfile = createAsyncThunk(
    "admin/getAdminProfile",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/admin/profile/get", {
                withCredentials: true,
            });
            return response.data.user;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to get admin profile")
            );
        }
    }
);

export const updateAdminProfile = createAsyncThunk(
    "admin/updateAdminProfile",
    async (profileData, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                "/api/admin/profile/update",
                profileData,
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to update admin profile")
            );
        }
    }
);

export const updateAdminPassword = createAsyncThunk(
    "admin/updateAdminPassword",
    async (passwordData, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                "/api/admin/profile/password",
                passwordData,
                { withCredentials: true }
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to update admin password")
            );
        }
    }
);

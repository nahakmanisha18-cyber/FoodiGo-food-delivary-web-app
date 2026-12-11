import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getRequestConfig = () => {
    if (typeof window === "undefined") {
        return { withCredentials: true };
    }

    const token =
        sessionStorage.getItem("TOKEN") ||
        localStorage.getItem("TOKEN") ||
        "";

    return {
        withCredentials: true,
        ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    };
};

const getErrorMessage = (error, fallback) =>
    error.response?.data?.message || error.message || fallback;

export const getAllNotifications = createAsyncThunk(
    "notification/getAll",
    async ({ page = 1, limit = 25 } = {}, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `/api/notification/all?page=${page}&limit=${limit}`,
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Could not load notifications.")
            );
        }
    }
);

export const markNotificationAsRead = createAsyncThunk(
    "notification/read",
    async (notificationId, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                `/api/notification/read/${notificationId}`,
                {},
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Could not mark notification as read.")
            );
        }
    }
);

export const markAllNotificationsAsRead = createAsyncThunk(
    "notification/readAll",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.patch(
                "/api/notification/read-all",
                {},
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Could not mark notifications as read.")
            );
        }
    }
);

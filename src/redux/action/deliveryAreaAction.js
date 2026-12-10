"use client";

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

export const checkDeliveryArea = createAsyncThunk(
    "deliveryArea/check",
    async (pincode, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/delivery-area/check", {
                ...getRequestConfig(),
                params: { pincode },
            });
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to check delivery availability.")
            );
        }
    }
);

export const getAllDeliveryAreas = createAsyncThunk(
    "deliveryArea/getAll",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "/api/delivery-area/all",
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to fetch delivery areas.")
            );
        }
    }
);

export const createDeliveryArea = createAsyncThunk(
    "deliveryArea/create",
    async (deliveryAreaData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/delivery-area/create",
                deliveryAreaData,
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to create delivery area.")
            );
        }
    }
);

export const updateDeliveryArea = createAsyncThunk(
    "deliveryArea/update",
    async ({ id, deliveryAreaData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `/api/delivery-area/update/${encodeURIComponent(id)}`,
                deliveryAreaData,
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to update delivery area.")
            );
        }
    }
);

export const deleteDeliveryArea = createAsyncThunk(
    "deliveryArea/delete",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.delete(
                `/api/delivery-area/delete/${encodeURIComponent(id)}`,
                getRequestConfig()
            );
            return { ...response.data, id };
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to delete delivery area.")
            );
        }
    }
);

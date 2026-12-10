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

const postCheckoutRequest = async (url, data, rejectWithValue, fallback) => {
    try {
        const response = await axios.post(
            url,
            data,
            getRequestConfig()
        );
        return response.data;
    } catch (error) {
        return rejectWithValue(getErrorMessage(error, fallback));
    }
};

export const createCodOrder = createAsyncThunk(
    "order/createCod",
    async (data, { rejectWithValue }) =>
        postCheckoutRequest(
            "/api/orders/cod",
            data,
            rejectWithValue,
            "Could not place the COD order."
        )
);

export const createRazorpayOrder = createAsyncThunk(
    "order/createRazorpay",
    async (data, { rejectWithValue }) =>
        postCheckoutRequest(
            "/api/payment/create-order",
            data,
            rejectWithValue,
            "Could not create the Razorpay payment order."
        )
);

export const verifyRazorpayPayment = createAsyncThunk(
    "order/verifyRazorpay",
    async (data, { rejectWithValue }) =>
        postCheckoutRequest(
            "/api/payment/verify",
            data,
            rejectWithValue,
            "Could not verify the Razorpay payment."
        )
);

export const reconcileRazorpayPayment = createAsyncThunk(
    "order/reconcileRazorpay",
    async (data, { rejectWithValue }) =>
        postCheckoutRequest(
            "/api/payment/reconcile",
            data,
            rejectWithValue,
            "Could not reconcile the Razorpay payment."
        )
);

export const getUserOrders = createAsyncThunk(
    "order/getUserOrders",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "/api/user/orders",
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Could not load your orders.")
            );
        }
    }
);

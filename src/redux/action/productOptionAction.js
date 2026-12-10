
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


// 1. CREATE PRODUCT OPTIONS
export const createProductOption = createAsyncThunk(
    "productOption/createProductOption",
    async (optionData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/admin/productOption/create",
                optionData,
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to create product options")
            );
        }
    }
);


// 2. UPDATE PRODUCT OPTIONS
export const updateProductOption = createAsyncThunk(
    "productOption/updateProductOption",
    async ({ id, optionData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `/api/admin/productOption/edit/${id}`,
                optionData,
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to update product options")
            );
        }
    }
);


// 3. DELETE PRODUCT OPTIONS
export const deleteProductOption = createAsyncThunk(
    "productOption/deleteProductOption",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.delete(
                `/api/admin/productOption/delete/${id}`,
                getRequestConfig()
            );

            return {
                ...response.data,
                id,
            };
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to delete product options")
            );
        }
    }
);


// 4. GET ALL PRODUCT OPTIONS (ADMIN)
export const getAllProductOptions = createAsyncThunk(
    "productOption/getAllProductOptions",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "/api/admin/productOption/all",
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to fetch product options")
            );
        }
    }
);


// 5. GET PRODUCT OPTIONS BY PRODUCT ID (CUSTOMER)
export const getProductOptionDetails = createAsyncThunk(
    "productOption/getProductOptionDetails",
    async (productId, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `/api/productOption/details/${productId}`,
                {
                    withCredentials: true,
                }
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to fetch product option details")
            );
        }
    }
);

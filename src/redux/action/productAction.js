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

export const getAllProducts = createAsyncThunk(
    "product/getAllProducts",
    async (params = {}, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                "/api/admin/product/all",
                {
                    ...getRequestConfig(),
                    params,
                }
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                getErrorMessage(error, "Failed to fetch products")
            );
        }
    }
);

export const fetchProductById = createAsyncThunk(
    "product/fetchProductById",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `/api/admin/product/edit/${id}`,
                getRequestConfig()
            );
            return response.data.product;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to fetch product"));
        }
    }
);

export const createProduct = createAsyncThunk(
    "product/createProduct",
    async (productData, { rejectWithValue }) => {
        try {
            const response = await axios.post(
                "/api/admin/product/create",
                productData,
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to create product"));
        }
    }
);

export const updateProduct = createAsyncThunk(
    "product/updateProduct",
    async ({ id, productData }, { rejectWithValue }) => {
        try {
            const response = await axios.put(
                `/api/admin/product/edit/${id}`,
                productData,
                getRequestConfig()
            );
            return response.data;
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to update product"));
        }
    }
);

export const deleteProduct = createAsyncThunk(
    "product/deleteProduct",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.delete(
                `/api/admin/product/delete/${id}`,
                getRequestConfig()
            );
            return { ...response.data, id };
        } catch (error) {
            return rejectWithValue(getErrorMessage(error, "Failed to delete product"));
        }
    }
);



// GET PRODUCT DETAILS
export const getProductDetails = createAsyncThunk(
    "product/getProductDetails",
    async (id, { rejectWithValue }) => {
        try {
            const response = await axios.get(
                `/api/admin/product/details/${id}`,
                getRequestConfig()
            );

            return response.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch product details."
            );
        }
    }
);
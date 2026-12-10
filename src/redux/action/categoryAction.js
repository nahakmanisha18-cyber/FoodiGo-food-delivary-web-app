
"use client";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const getToken = () => {
    if (typeof window === "undefined") return "";

    return (
        sessionStorage.getItem("TOKEN") ||
        localStorage.getItem("TOKEN") ||
        ""
    );
};

const getRequestConfig = () => {
    const token = getToken();

    return {
        withCredentials: true,
        ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
    };
};

// 1. Create Category
export const createCategory = createAsyncThunk(
    "category/createCategory",
    async (categoryData, { rejectWithValue }) => {
        try {
            const res = await axios.post(
                "/api/admin/category/create",
                categoryData,
                getRequestConfig()
            );

            return res.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to create category"
            );
        }
    }
);

// 2. Get All Categories
export const getAllCategories = createAsyncThunk(
    "category/getAllCategories",
    async (_, { rejectWithValue }) => {
        try {
            const res = await axios.get(
                "/api/admin/category/all",
                getRequestConfig()
            );

            return res.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to fetch categories"
            );
        }
    }
);

// 3. Update Category
export const updateCategory = createAsyncThunk(
    "category/updateCategory",
    async ({ id, categoryData }, { rejectWithValue }) => {
        try {
            const res = await axios.put(
                `/api/admin/category/edit/${id}`,
                categoryData,
                getRequestConfig()
            );

            return res.data;
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to update category"
            );
        }
    }
);

// 4. Delete Category
export const deleteCategory = createAsyncThunk(
    "category/deleteCategory",
    async (id, { rejectWithValue }) => {
        try {
            const res = await axios.delete(
                `/api/admin/category/delete/${id}`,
                getRequestConfig()
            );

            return { ...res.data, id };
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                "Failed to delete category"
            );
        }
    }
);

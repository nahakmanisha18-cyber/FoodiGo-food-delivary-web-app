"use client";

import { createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

export const getAllUsers = createAsyncThunk(
    "users/getAllUsers",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axios.get("/api/admin/users/all", {
                withCredentials: true,
            });

            return {
                users: response.data.users,
                count: response.data.count,
            };
        } catch (error) {
            return rejectWithValue(
                error.response?.data?.message ||
                    error.message ||
                    "Failed to fetch users."
            );
        }
    }
);

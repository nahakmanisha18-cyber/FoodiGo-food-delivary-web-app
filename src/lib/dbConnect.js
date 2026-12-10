
import mongoose from "mongoose";

const cache = globalThis.mongooseCache || {
    connection: null,
    promise: null,
};

globalThis.mongooseCache = cache;

export const isDatabaseConnectionError = (error) =>
    [
        "MongoNetworkError",
        "MongoNetworkTimeoutError",
        "MongoServerSelectionError",
        "MongooseServerSelectionError",
    ].includes(error?.name) ||
    [
        "ETIMEDOUT",
        "ECONNREFUSED",
        "ENOTFOUND",
        "EHOSTUNREACH",
    ].includes(error?.code) ||
    [
        "MongoNetworkError",
        "MongoNetworkTimeoutError",
        "MongoServerSelectionError",
        "MongooseServerSelectionError",
    ].includes(error?.cause?.name) ||
    [
        "ETIMEDOUT",
        "ECONNREFUSED",
        "ENOTFOUND",
        "EHOSTUNREACH",
    ].includes(error?.cause?.code);

export const dbConnect = async () => {
    const mongoUri = process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("MONGO_URI is not configured.");
    }

    if (cache.connection && mongoose.connection.readyState === 1) {
        return cache.connection;
    }

    if (mongoose.connection.readyState === 0) {
        cache.connection = null;
        cache.promise = null;
    }

    if (!cache.promise) {
        cache.promise = mongoose
            .connect(mongoUri, {
                serverSelectionTimeoutMS: 7000,
                maxPoolSize: 10,
            })
            .then((connection) => {
                cache.connection = connection;
                console.log("Database connected successfully");
                return connection;
            })
            .catch((error) => {
                cache.promise = null;
                throw error;
            });
    }

    return cache.promise;
};

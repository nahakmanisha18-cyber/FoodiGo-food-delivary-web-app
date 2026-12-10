"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAllUsers } from "@/redux/action/userAction";
import LoadingOverlay from "@/Components/Common/Feedback/LoadingOverlay";
import { useFeedback } from "@/Components/Common/Feedback/FeedbackProvider";
import "./User.css";

const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
};

export default function UserTable() {
    const dispatch = useDispatch();
    const [searchQuery, setSearchQuery] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [verificationFilter, setVerificationFilter] = useState("all");
    const { users, count, isLoading, errorMessage, fetchStatus } = useSelector(
        (state) => state.userstore
    );
    const { showError } = useFeedback();

    const loadUsers = useCallback(async () => {
        const result = await dispatch(getAllUsers());
        if (getAllUsers.rejected.match(result)) {
            showError(result.payload || "Failed to fetch users.");
        }
    }, [dispatch, showError]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const filteredUsers = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        return users.filter((user) => {
            const matchesSearch =
                !query ||
                [user.fullName, user.email, user.phoneNumber].some((value) =>
                    String(value || "").toLowerCase().includes(query)
                );
            const matchesRole =
                roleFilter === "all" || (user.role || "user") === roleFilter;
            const status = user.isBlocked
                ? "blocked"
                : user.isActive === false
                    ? "inactive"
                    : "active";
            const matchesStatus =
                statusFilter === "all" || status === statusFilter;
            const matchesVerification =
                verificationFilter === "all" ||
                (user.isEmailVerified ? "verified" : "unverified") ===
                    verificationFilter;

            return (
                matchesSearch &&
                matchesRole &&
                matchesStatus &&
                matchesVerification
            );
        });
    }, [users, searchQuery, roleFilter, statusFilter, verificationFilter]);

    const hasActiveFilters =
        searchQuery !== "" ||
        roleFilter !== "all" ||
        statusFilter !== "all" ||
        verificationFilter !== "all";

    const clearFilters = () => {
        setSearchQuery("");
        setRoleFilter("all");
        setStatusFilter("all");
        setVerificationFilter("all");
    };

    if (isLoading || fetchStatus === "idle") {
        return <LoadingOverlay isOpen message="Loading..." />;
    }

    if (errorMessage) {
        return (
            <section className="user-admin-page">
                <div className="user-admin-error" role="alert">
                    <h1>Could not load users</h1>
                    <p>{errorMessage}</p>
                    <button
                        className="user-admin-retry"
                        type="button"
                        onClick={loadUsers}
                    >
                        Try again
                    </button>
                </div>
            </section>
        );
    }

    return (
        <section className="user-admin-page">
            <div className="user-admin-heading">
                <div>
                    <h1>Users</h1>
                    <p>View registered accounts and their account status.</p>
                </div>
                <span className="user-admin-count">
                    {count} {count === 1 ? "user" : "users"}
                </span>
            </div>

            <div className="user-admin-card">
                <div className="user-admin-toolbar">
                    <div className="user-admin-search">
                        <i className="bi bi-search" aria-hidden="true" />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(event) => setSearchQuery(event.target.value)}
                            placeholder="Search name, email, or phone..."
                            aria-label="Search users by name, email, or phone"
                        />
                    </div>

                    <div className="user-admin-filters">
                        <label className="user-admin-filter">
                           
                            <select
                                value={roleFilter}
                                onChange={(event) => setRoleFilter(event.target.value)}
                                aria-label="Filter users by role"
                            >
                                <option value="all">All roles</option>
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                        </label>

                        <label className="user-admin-filter">
                          
                            <select
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                                aria-label="Filter users by account status"
                            >
                                <option value="all">All statuses</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                                <option value="blocked">Blocked</option>
                            </select>
                        </label>

                        <label className="user-admin-filter">
                           
                            <select
                                value={verificationFilter}
                                onChange={(event) =>
                                    setVerificationFilter(event.target.value)
                                }
                                aria-label="Filter users by email verification"
                            >
                                <option value="all">All emails</option>
                                <option value="verified">Verified</option>
                                <option value="unverified">Not verified</option>
                            </select>
                        </label>

                        {hasActiveFilters && (
                            <button
                                className="user-admin-clear-filters"
                                type="button"
                                onClick={clearFilters}
                            >
                                Clear
                            </button>
                        )}
                    </div>

                </div>
                <div className="user-admin-table-scroll">
                    <table className="user-admin-table">
                        <thead>
                            <tr>
                                <th scope="col">User</th>
                                <th scope="col">Email</th>
                                <th scope="col">Phone</th>
                                <th scope="col">Role</th>
                                <th scope="col">Email verified</th>
                                <th scope="col">Status</th>
                                <th scope="col">Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.length === 0 ? (
                                <tr>
                                    <td className="user-admin-empty" colSpan={7}>
                                        {users.length === 0
                                            ? "No users found."
                                            : "No users match your search or filters."}
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user._id}>
                                        <td>
                                            <div className="user-admin-person">
                                                <span
                                                    className={`user-admin-avatar${user.profileImage?.trim() ? "" : " is-fallback"}`}
                                                >
                                                    {user.profileImage?.trim() ? (
                                                        <>
                                                            <img
                                                                src={user.profileImage}
                                                                alt=""
                                                                loading="lazy"
                                                                onError={(event) => {
                                                                    event.currentTarget.parentElement?.classList.add("is-fallback");
                                                                }}
                                                            />
                                                            <i className="bi bi-person-fill" aria-hidden="true" />
                                                        </>
                                                    ) : (
                                                        <i className="bi bi-person-fill" aria-hidden="true" />
                                                    )}
                                                </span>
                                                <div>
                                                    <strong>{user.fullName || "—"}</strong>
                                                    <span>
                                                        {user.authProvider || "local"} account
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="user-admin-email">
                                            {user.email || "—"}
                                        </td>
                                        <td>{user.phoneNumber || "—"}</td>
                                        <td>
                                            <span
                                                className={`user-admin-role is-${user.role || "user"}`}
                                            >
                                                {user.role || "user"}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`user-admin-verified is-${user.isEmailVerified ? "verified" : "unverified"}`}
                                            >
                                                {user.isEmailVerified ? "Verified" : "Not verified"}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`user-admin-state is-${user.isBlocked ? "blocked" : user.isActive === false ? "inactive" : "active"}`}
                                            >
                                                {user.isBlocked
                                                    ? "Blocked"
                                                    : user.isActive === false
                                                        ? "Inactive"
                                                        : "Active"}
                                            </span>
                                        </td>
                                        <td>{formatDate(user.createdAt)}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </section>
    );
}

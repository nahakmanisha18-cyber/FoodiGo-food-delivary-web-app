"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getAdminDashboard } from "@/redux/action/adminAction";
import {
    CustomerOverview,
    DashboardStats,
    OrderOverview,
    ProductAvailability,
    RecentOrders,
    SalesOverview,
    TopSellingProducts,
} from "./DashboardWidgets";
import "./DashboardOverview.css";

const formatDate = (value) =>
    new Intl.DateTimeFormat("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(value));

function DashboardLoading() {
    return (
        <div className="admin-dashboard-skeleton" aria-label="Loading dashboard data">
            <div className="admin-dashboard-stats">
                {Array.from({ length: 6 }, (_, index) => (
                    <div className="admin-skeleton-card" key={index} />
                ))}
            </div>
            <div className="admin-dashboard-grid">
                <div className="admin-skeleton-panel is-wide" />
                <div className="admin-skeleton-panel" />
            </div>
            <div className="admin-dashboard-grid">
                <div className="admin-skeleton-panel" />
                <div className="admin-skeleton-panel" />
            </div>
        </div>
    );
}

export default function Dashboard() {
    const dispatch = useDispatch();
    const profile = useSelector((state) => state.adminstore.profile);
    const {
        dashboard,
        dashboardStatus,
        dashboardErrorMessage,
    } = useSelector((state) => state.adminstore);
    const [period, setPeriod] = useState("7d");

    useEffect(() => {
        dispatch(getAdminDashboard({ period }));
    }, [dispatch, period]);

    const dashboardIsCurrent = dashboard?.period === period;
    const currentDashboard = dashboardIsCurrent ? dashboard : null;
    const displayName =
        profile?.name || profile?.email?.split("@")[0] || "Admin";
    const handleRefresh = () =>
        dispatch(getAdminDashboard({ period, force: true }));

    return (
        <div className="admin-dashboard">
            <header className="admin-dashboard-header">
                <div>
                    <p className="admin-dashboard-kicker">FoodiGo administration</p>
                    <h1>Dashboard Overview</h1>
                    <p className="admin-dashboard-welcome">
                        Welcome back, {displayName}! Here&apos;s what&apos;s happening
                        with your FoodiGo store.
                    </p>
                </div>
                <div className="admin-dashboard-controls">
                    <div className="admin-dashboard-date">
                        <i className="bi bi-calendar3" aria-hidden="true" />
                        <span>
                            {currentDashboard?.dateRange?.end
                                ? formatDate(currentDashboard.dateRange.end)
                                : "Today"}
                        </span>
                    </div>
                    <label className="admin-period-select">
                        <span className="admin-sr-only">Analytics date range</span>
                        <i className="bi bi-calendar-range" aria-hidden="true" />
                        <select
                            value={period}
                            onChange={(event) => setPeriod(event.target.value)}
                        >
                            <option value="7d">Last 7 days</option>
                            <option value="30d">Last 30 days</option>
                        </select>
                    </label>
                    <button
                        className="admin-dashboard-refresh"
                        type="button"
                        onClick={handleRefresh}
                        disabled={dashboardStatus === "loading"}
                        aria-label="Refresh dashboard data"
                    >
                        <i
                            className={`bi bi-arrow-clockwise${dashboardStatus === "loading" ? " is-spinning" : ""}`}
                            aria-hidden="true"
                        />
                        <span>Refresh</span>
                    </button>
                </div>
            </header>

            {dashboardStatus === "failed" && currentDashboard && (
                <div className="admin-dashboard-error is-inline" role="alert">
                    <span>{dashboardErrorMessage}</span>
                    <button type="button" onClick={handleRefresh}>Try again</button>
                </div>
            )}

            {!currentDashboard &&
                ["idle", "loading"].includes(dashboardStatus) && (
                <DashboardLoading />
            )}

            {!currentDashboard && dashboardStatus === "failed" && (
                <div className="admin-dashboard-error" role="alert">
                    <span className="admin-error-icon">
                        <i className="bi bi-exclamation-triangle" aria-hidden="true" />
                    </span>
                    <h2>Dashboard data is unavailable</h2>
                    <p>{dashboardErrorMessage}</p>
                    <button type="button" onClick={handleRefresh}>Retry loading</button>
                </div>
            )}

            {currentDashboard && (
                <>
                    <DashboardStats stats={currentDashboard.stats} />
                    <div className="admin-dashboard-grid is-primary">
                        <SalesOverview
                            revenue={currentDashboard.revenue}
                            period={period}
                        />
                        <OrderOverview statuses={currentDashboard.orderStatuses} />
                    </div>
                    <div className="admin-dashboard-grid is-secondary">
                        <CustomerOverview
                            stats={currentDashboard.stats}
                            growth={currentDashboard.customerGrowth}
                        />
                        <ProductAvailability
                            stats={currentDashboard.stats}
                            lowStockProducts={currentDashboard.lowStockProducts}
                            threshold={currentDashboard.lowStockThreshold}
                        />
                    </div>
                    <div className="admin-dashboard-grid is-orders">
                        <TopSellingProducts products={currentDashboard.topProducts} />
                        <RecentOrders orders={currentDashboard.recentOrders} />
                    </div>
                </>
            )}
        </div>
    );
}
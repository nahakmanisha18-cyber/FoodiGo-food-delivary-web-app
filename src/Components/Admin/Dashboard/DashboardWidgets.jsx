"use client";

import { useEffect, useState } from "react";

const ORDER_STATUS_DETAILS = {
    pending_payment: { label: "Pending payment", color: "#f28c45" },
    placed: { label: "Placed", color: "#55977b" },
    preparing: { label: "Preparing", color: "#8bb79a" },
    out_for_delivery: { label: "Out for delivery", color: "#d8aa58" },
    delivered: { label: "Delivered", color: "#173f35" },
    cancelled: { label: "Cancelled", color: "#c87870" },
};

const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);

const formatCompactMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(Number(amount) || 0);

const formatDate = (value) => {
    if (!value) return "—";
    return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "UTC",
    }).format(new Date(value));
};

const formatDay = (value) =>
    new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        timeZone: "UTC",
    }).format(new Date(`${value}T00:00:00Z`));

export function DashboardStats({ stats }) {
    const cards = [
        {
            title: "Total Revenue",
            value: formatMoney(stats.totalRevenue),
            note: "Collected payments only",
            icon: "bi-currency-rupee",
            tone: "revenue",
        },
        {
            title: "Total Orders",
            value: Number(stats.totalOrders) || 0,
            note: "All recorded orders",
            icon: "bi-receipt",
            tone: "orders",
        },
        {
            title: "Total Customers",
            value: Number(stats.totalCustomers) || 0,
            note: `${Number(stats.newCustomers) || 0} new in this period`,
            icon: "bi-people",
            tone: "customers",
        },
        {
            title: "Total Products",
            value: Number(stats.totalProducts) || 0,
            note: `${Number(stats.activeProducts) || 0} active`,
            icon: "bi-basket",
            tone: "products",
        },
        {
            title: "Pending Orders",
            value: Number(stats.pendingOrders) || 0,
            note: "Not delivered or cancelled",
            icon: "bi-hourglass-split",
            tone: "pending",
        },
        {
            title: "Delivered Orders",
            value: Number(stats.deliveredOrders) || 0,
            note: "Completed deliveries",
            icon: "bi-check2-circle",
            tone: "delivered",
        },
    ];

    return (
        <section className="admin-dashboard-stats" aria-label="Store statistics">
            {cards.map((card) => (
                <article
                    className={`admin-stat-card is-${card.tone}`}
                    key={card.title}
                >
                    <div className="admin-stat-card-top">
                        <span>{card.title}</span>
                        <span className="admin-stat-icon" aria-hidden="true">
                            <i className={`bi ${card.icon}`} />
                        </span>
                    </div>
                    <strong className="admin-stat-value">{card.value}</strong>
                    <span className="admin-stat-note">{card.note}</span>
                </article>
            ))}
        </section>
    );
}

export function SalesOverview({ revenue, period }) {
    const series = revenue?.revenueSeries || [];
    const maxValue = Math.max(0, ...series.map((item) => Number(item.value) || 0));
    const hasRevenue = maxValue > 0;
    const chart = { width: 760, height: 270, left: 62, right: 18, top: 18, bottom: 42 };
    const plotWidth = chart.width - chart.left - chart.right;
    const plotHeight = chart.height - chart.top - chart.bottom;
    const ceiling = maxValue || 1;
    const pointFor = (item, index) => ({
        x:
            chart.left +
            (series.length <= 1 ? plotWidth / 2 : (index / (series.length - 1)) * plotWidth),
        y: chart.top + plotHeight - ((Number(item.value) || 0) / ceiling) * plotHeight,
    });
    const points = series.map(pointFor);
    const linePath = points
        .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`)
        .join(" ");
    const areaPath = points.length
        ? `${linePath} L ${points[points.length - 1].x} ${chart.top + plotHeight} L ${points[0].x} ${chart.top + plotHeight} Z`
        : "";
    const previousRevenue = Number(revenue?.previousRevenue) || 0;
    const periodRevenue = Number(revenue?.periodRevenue) || 0;
    const comparison =
        previousRevenue > 0
            ? `${periodRevenue >= previousRevenue ? "+" : ""}${(((periodRevenue - previousRevenue) / previousRevenue) * 100).toFixed(1)}% vs previous ${period}`
            : "No prior collected revenue to compare";
    const labelIndexes = new Set(
        series.length <= 7
            ? series.map((_, index) => index)
            : [0, 1, 2, 3, 4].map((step) =>
                Math.round((step * (series.length - 1)) / 4)
            )
    );

    return (
        <section className="admin-panel admin-sales-panel">
            <div className="admin-panel-heading">
                <div>
                    <p className="admin-eyebrow">Revenue analytics</p>
                    <h2>Sales Overview</h2>
                    <p className="admin-panel-description">
                        Only successfully paid orders are included.
                    </p>
                </div>
                <div className="admin-sales-total">
                    <strong>{formatMoney(periodRevenue)}</strong>
                    <span>{comparison}</span>
                </div>
            </div>

            {hasRevenue ? (
                <div className="admin-sales-chart-wrap">
                    <svg
                        className="admin-sales-chart"
                        viewBox={`0 0 ${chart.width} ${chart.height}`}
                        role="img"
                        aria-label={`Collected revenue over the last ${period === "7d" ? "7" : "30"} days`}
                    >
                        <defs>
                            <linearGradient id="admin-sales-area" x1="0" x2="0" y1="0" y2="1">
                                <stop offset="0%" stopColor="#173f35" stopOpacity=".22" />
                                <stop offset="100%" stopColor="#173f35" stopOpacity=".01" />
                            </linearGradient>
                        </defs>
                        {[0, 0.5, 1].map((fraction) => {
                            const y = chart.top + plotHeight * fraction;
                            const value = ceiling * (1 - fraction);
                            return (
                                <g key={fraction}>
                                    <line
                                        className="admin-chart-grid"
                                        x1={chart.left}
                                        x2={chart.width - chart.right}
                                        y1={y}
                                        y2={y}
                                    />
                                    <text
                                        className="admin-chart-axis-label"
                                        x={chart.left - 10}
                                        y={y + 4}
                                        textAnchor="end"
                                    >
                                        {formatCompactMoney(value)}
                                    </text>
                                </g>
                            );
                        })}
                        <path d={areaPath} fill="url(#admin-sales-area)" />
                        <path className="admin-sales-line" d={linePath} />
                        {points.map((point, index) => (
                            <circle
                                className="admin-sales-point"
                                cx={point.x}
                                cy={point.y}
                                r={series.length > 14 ? 3 : 4}
                                key={series[index].date}
                            >
                                <title>
                                    {formatDay(series[index].date)}:{" "}
                                    {formatMoney(series[index].value)}
                                </title>
                            </circle>
                        ))}
                        {series.map((item, index) =>
                            labelIndexes.has(index) ? (
                                <text
                                    className="admin-chart-axis-label"
                                    x={points[index].x}
                                    y={chart.height - 12}
                                    textAnchor="middle"
                                    key={item.date}
                                >
                                    {formatDay(item.date)}
                                </text>
                            ) : null
                        )}
                    </svg>
                </div>
            ) : (
                <div className="admin-panel-empty">
                    <span className="admin-empty-icon">
                        <i className="bi bi-graph-up" aria-hidden="true" />
                    </span>
                    <strong>No collected revenue in this period</strong>
                    <span>Paid order activity will appear here.</span>
                </div>
            )}
        </section>
    );
}

export function OrderOverview({ statuses }) {
    const total = statuses.reduce((sum, item) => sum + (Number(item.count) || 0), 0);
    let accumulated = 0;
    const gradientStops = statuses.map((item) => {
        const detail = ORDER_STATUS_DETAILS[item.status];
        const start = total ? (accumulated / total) * 360 : 0;
        accumulated += Number(item.count) || 0;
        const end = total ? (accumulated / total) * 360 : 360;
        return `${detail.color} ${start}deg ${end}deg`;
    });

    return (
        <section className="admin-panel admin-order-panel">
            <div className="admin-panel-heading">
                <div>
                    <p className="admin-eyebrow">Fulfilment</p>
                    <h2>Order Overview</h2>
                    <p className="admin-panel-description">All order statuses</p>
                </div>
            </div>
            <div className="admin-order-overview">
                <div
                    className={`admin-order-donut${total ? "" : " is-empty"}`}
                    style={{
                        background: total
                            ? `conic-gradient(${gradientStops.join(", ")})`
                            : undefined,
                    }}
                    role="img"
                    aria-label={`${total} total orders by status`}
                >
                    <div className="admin-order-donut-hole">
                        <strong>{total}</strong>
                        <span>orders</span>
                    </div>
                </div>
                <ul className="admin-order-legend">
                    {statuses.map((item) => {
                        const detail = ORDER_STATUS_DETAILS[item.status];
                        return (
                            <li key={item.status}>
                                <span
                                    className="admin-order-legend-dot"
                                    style={{ backgroundColor: detail.color }}
                                    aria-hidden="true"
                                />
                                <span>{detail.label}</span>
                                <strong>{Number(item.count) || 0}</strong>
                            </li>
                        );
                    })}
                </ul>
            </div>
            {!total && (
                <p className="admin-inline-empty">Order counts will appear when orders are placed.</p>
            )}
        </section>
    );
}

export function CustomerOverview({ stats, growth }) {
    const maxCount = Math.max(1, ...growth.map((item) => Number(item.count) || 0));
    const hasGrowth = growth.some((item) => Number(item.count) > 0);

    return (
        <section className="admin-panel admin-customer-panel">
            <div className="admin-panel-heading">
                <div>
                    <p className="admin-eyebrow">Community</p>
                    <h2>Customer Overview</h2>
                    <p className="admin-panel-description">
                        New registrations during the selected period
                    </p>
                </div>
            </div>
            <div className="admin-customer-metrics">
                <div>
                    <span>Total customers</span>
                    <strong>{Number(stats.totalCustomers) || 0}</strong>
                </div>
                <div>
                    <span>New customers</span>
                    <strong>{Number(stats.newCustomers) || 0}</strong>
                </div>
                <div>
                    <span>Active</span>
                    <strong>{Number(stats.activeCustomers) || 0}</strong>
                </div>
                <div>
                    <span>Blocked</span>
                    <strong>{Number(stats.blockedCustomers) || 0}</strong>
                </div>
            </div>
            {hasGrowth ? (
                <div className="admin-customer-chart" aria-label="Daily new customer registrations">
                    {growth.map((item) => (
                        <div
                            className="admin-customer-bar-column"
                            key={item.date}
                            title={`${formatDay(item.date)}: ${item.count} new customers`}
                        >
                            <span
                                className="admin-customer-bar"
                                style={{
                                    height: `${Math.max(4, ((Number(item.count) || 0) / maxCount) * 64)}px`,
                                }}
                            />
                            <small>{formatDay(item.date).split(" ")[0]}</small>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="admin-customer-empty">
                    No new registrations in this period.
                </div>
            )}
        </section>
    );
}

function ProductImage({ src, alt, compact = false }) {
    const [failed, setFailed] = useState(!src);

    useEffect(() => {
        setFailed(!src);
    }, [src]);

    return (
        <span className={`admin-product-image${compact ? " is-compact" : ""}`}>
            {!failed ? (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    onError={() => setFailed(true)}
                />
            ) : (
                <i className="bi bi-egg-fried" aria-hidden="true" />
            )}
        </span>
    );
}

export function TopSellingProducts({ products }) {
    return (
        <section className="admin-panel admin-top-products-panel">
            <div className="admin-panel-heading">
                <div>
                    <p className="admin-eyebrow">Best sellers</p>
                    <h2>Top Selling Products</h2>
                    <p className="admin-panel-description">
                        Ranked by delivered order quantities
                    </p>
                </div>
            </div>
            {products.length ? (
                <ol className="admin-top-products">
                    {products.map((product, index) => (
                        <li key={product.id}>
                            <span className="admin-product-rank">{index + 1}</span>
                            <ProductImage src={product.image} alt={product.name} compact />
                            <span className="admin-product-copy">
                                <strong>{product.name}</strong>
                                <small>{product.category}</small>
                            </span>
                            <span className="admin-product-sales">
                                <strong>{product.unitsSold}</strong>
                                <small>units</small>
                            </span>
                            <span className="admin-product-revenue">
                                {formatMoney(product.revenueGenerated)}
                            </span>
                        </li>
                    ))}
                </ol>
            ) : (
                <div className="admin-panel-empty">
                    <span className="admin-empty-icon">
                        <i className="bi bi-basket" aria-hidden="true" />
                    </span>
                    <strong>No completed sales yet</strong>
                    <span>Products from delivered orders will appear here.</span>
                </div>
            )}
        </section>
    );
}

export function ProductAvailability({ stats, lowStockProducts, threshold }) {
    return (
        <section className="admin-panel admin-availability-panel">
            <div className="admin-panel-heading">
                <div>
                    <p className="admin-eyebrow">Inventory</p>
                    <h2>Product Availability</h2>
                    <p className="admin-panel-description">
                        Low stock means {threshold} or fewer units.
                    </p>
                </div>
            </div>
            <div className="admin-inventory-counts">
                <div className="is-available">
                    <span>Available</span>
                    <strong>{Number(stats.availableProducts) || 0}</strong>
                </div>
                <div className="is-unavailable">
                    <span>Unavailable</span>
                    <strong>{Number(stats.unavailableProducts) || 0}</strong>
                </div>
                <div className="is-low-stock">
                    <span>Low stock</span>
                    <strong>{Number(stats.lowStockProducts) || 0}</strong>
                </div>
                <div className="is-out-stock">
                    <span>Out of stock</span>
                    <strong>{Number(stats.outOfStockProducts) || 0}</strong>
                </div>
            </div>
            {lowStockProducts.length ? (
                <ul className="admin-low-stock-list">
                    {lowStockProducts.map((product) => (
                        <li key={product.id}>
                            <ProductImage src={product.image} alt={product.name} compact />
                            <strong>{product.name}</strong>
                            <span
                                className={`admin-stock-badge${product.stockQuantity <= 0 ? " is-out" : ""}`}
                            >
                                {product.stockQuantity <= 0
                                    ? "Out of stock"
                                    : `${product.stockQuantity} left`}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <div className="admin-inline-empty">
                    No active products are at or below the low-stock threshold.
                </div>
            )}
        </section>
    );
}

function OrderDetailsModal({ order, onClose }) {
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") onClose();
        };
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    if (!order) return null;

    return (
        <div
            className="admin-order-modal-backdrop"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                className="admin-order-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="admin-order-modal-title"
            >
                <header>
                    <div>
                        <p className="admin-eyebrow">Order details</p>
                        <h2 id="admin-order-modal-title">
                            #{order.id.slice(-8).toUpperCase()}
                        </h2>
                    </div>
                    <button
                        type="button"
                        className="admin-modal-close"
                        onClick={onClose}
                        aria-label="Close order details"
                    >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                </header>
                <div className="admin-order-modal-meta">
                    <span>{order.customerName}</span>
                    <span>{formatDate(order.createdAt)}</span>
                    <span>{formatMoney(order.totalAmount)}</span>
                </div>
                <ul className="admin-order-modal-items">
                    {order.items.map((item, index) => (
                        <li key={`${order.id}-${index}`}>
                            <span>
                                <strong>{item.productName || "Product"}</strong>
                                <small>
                                    Qty {Number(item.quantity) || 0}
                                    {item.selectedVariant
                                        ? ` · ${item.selectedVariant}`
                                        : ""}
                                    {item.selectedAddOns?.length
                                        ? ` · ${item.selectedAddOns.join(", ")}`
                                        : ""}
                                </small>
                            </span>
                            <strong>{formatMoney(item.totalPrice)}</strong>
                        </li>
                    ))}
                </ul>
                <footer>
                    <span>
                        {order.paymentMethod === "cod"
                            ? "Cash on Delivery"
                            : "Razorpay"}
                        {" · "}
                        {order.paymentStatus === "paid"
                            ? "Paid"
                            : "Payment pending"}
                    </span>
                    <span className="admin-order-modal-status">
                        {ORDER_STATUS_DETAILS[order.orderStatus]?.label || order.orderStatus}
                    </span>
                </footer>
            </section>
        </div>
    );
}

export function RecentOrders({ orders }) {
    const [selectedOrder, setSelectedOrder] = useState(null);

    return (
        <section className="admin-panel admin-recent-orders-panel">
            <div className="admin-panel-heading">
                <div>
                    <p className="admin-eyebrow">Latest activity</p>
                    <h2>Recent Orders</h2>
                </div>
                <span className="admin-panel-count">{orders.length} latest</span>
            </div>
            {orders.length ? (
                <div className="admin-table-scroll">
                    <table className="admin-orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Order Date</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th>Payment Status</th>
                                <th>Order Status</th>
                                <th aria-label="Actions" />
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => {
                                const orderStatus =
                                    ORDER_STATUS_DETAILS[order.orderStatus];
                                const paymentAttemptStatus =
                                    order.paymentStatus === "paid"
                                        ? "paid"
                                        : ["failed", "authorized", "captured"].includes(
                                            order.razorpayPaymentStatus
                                        )
                                            ? order.razorpayPaymentStatus
                                            : "pending";
                                const paymentLabel =
                                    paymentAttemptStatus === "paid"
                                        ? "Paid"
                                        : paymentAttemptStatus === "failed"
                                            ? "Failed"
                                            : ["authorized", "captured"].includes(
                                                paymentAttemptStatus
                                            )
                                                ? "Processing"
                                                : "Pending";
                                return (
                                    <tr key={order.id}>
                                        <td className="admin-order-id">
                                            #{order.id.slice(-8).toUpperCase()}
                                        </td>
                                        <td>{order.customerName || "Customer"}</td>
                                        <td>{formatDate(order.createdAt)}</td>
                                        <td className="admin-order-amount">
                                            {formatMoney(order.totalAmount)}
                                        </td>
                                        <td>
                                            {order.paymentMethod === "cod"
                                                ? "COD"
                                                : "Razorpay"}
                                        </td>
                                        <td>
                                            <span
                                                className={`admin-status-badge is-payment-${paymentAttemptStatus}`}
                                            >
                                                {paymentLabel}
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`admin-status-badge is-order-${order.orderStatus}`}
                                            >
                                                {orderStatus?.label || order.orderStatus}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                className="admin-view-order"
                                                type="button"
                                                onClick={() => setSelectedOrder(order)}
                                            >
                                                View details
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="admin-panel-empty is-compact">
                    <strong>No orders to show yet</strong>
                    <span>New orders will appear here.</span>
                </div>
            )}
            <OrderDetailsModal
                order={selectedOrder}
                onClose={() => setSelectedOrder(null)}
            />
        </section>
    );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
    { id: "dashboard", label: "Dashboard", href: "/admin", icon: "bi-speedometer2" },
    { id: "sliders", label: "Sliders", href: "/admin/slider", icon: "bi-images" },
    {
        id: "delivery-areas",
        label: "Delivery Areas",
        href: "/admin/delivery-area",
        icon: "bi-geo-alt",
    },
    {
        id: "products",
        label: "Products",
        icon: "bi-grid-1x2-fill",
        children: [
            { id: "products-list", label: "Products", href: "/admin/products" },
            { id: "categories", label: "Categories", href: "/admin/categories" },
        ],
    },
    { id: "users", label: "Users", href: "/admin/users", icon: "bi-people" },
];

function matchesPath(href, pathname) {
    if (!href || !pathname) return false;
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
}

function isItemActive(item, pathname) {
    return (
        matchesPath(item.href, pathname) ||
        item.children?.some((child) => isItemActive(child, pathname)) ||
        false
    );
}

function NavigationItem({ item, pathname, onNavigate }) {
    const hasChildren = Boolean(item.children?.length);
    const active = isItemActive(item, pathname);
    const [expanded, setExpanded] = useState(active);
    const submenuId = `dashboard-submenu-${item.id}`;

    return (
        <div className="dashboard-navigation-item">
            {hasChildren ? (
                <button
                    className={`dashboard-navigation-link dashboard-navigation-parent${active ? " is-active" : ""}`}
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={submenuId}
                    onClick={() => setExpanded((isExpanded) => !isExpanded)}
                >
                    {item.icon && <i className={`bi ${item.icon}`} aria-hidden="true" />}
                    <span>{item.label}</span>
                    <i
                        className={`bi bi-chevron-down dashboard-navigation-chevron${expanded ? " is-expanded" : ""}`}
                        aria-hidden="true"
                    />
                </button>
            ) : (
                <Link
                    className={`dashboard-navigation-link${active ? " is-active" : ""}`}
                    href={item.href}
                    key={item.id}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                >
                    {item.icon && <i className={`bi ${item.icon}`} aria-hidden="true" />}
                    <span>{item.label}</span>
                </Link>
            )}

            {hasChildren && expanded && (
                <div className="dashboard-navigation-children" id={submenuId}>
                    {item.children.map((child) => (
                        <NavigationItem
                            key={child.id}
                            item={child}
                            pathname={pathname}
                            onNavigate={onNavigate}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function Sidebar({
    isOpen,
    isLoading,
    onClose,
    onLogout,
}) {
    const pathname = usePathname();

    return (
        <>
            <button
                className={`dashboard-sidebar-backdrop${isOpen ? " is-open" : ""}`}
                type="button"
                aria-label="Close dashboard menu"
                aria-hidden={!isOpen}
                tabIndex={isOpen ? 0 : -1}
                onClick={onClose}
            />

            <aside
                className={`dashboard-sidebar${isOpen ? " is-open" : ""}`}
                id="dashboard-sidebar"
                aria-label="Dashboard sidebar"
            >
                <div className="dashboard-sidebar-brand-row">
                    <Link
                        className="dashboard-brand"
                        href="/"
                        aria-label="FoodiGo home"
                        onClick={onClose}
                    >
                        <img className="dashboard-brand-icon" src="/2.png" alt="" />
                        <img className="dashboard-brand-wordmark" src="/1.png" alt="FoodiGo" />

                    </Link>
                    <button
                        className="dashboard-sidebar-close"
                        type="button"
                        aria-label="Close dashboard menu"
                        onClick={onClose}
                    >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                    </button>
                </div>

                <nav className="dashboard-navigation" aria-label="Dashboard navigation">
                    {navigation.map((item) => (
                        <NavigationItem
                            key={item.id}
                            item={item}
                            pathname={pathname}
                            onNavigate={onClose}
                        />
                    ))}
                </nav>

                <div className="dashboard-sidebar-bottom">
                   

                    <button
                        className="dashboard-logout"
                        type="button"
                        onClick={onLogout}
                        disabled={isLoading}
                    >
                        <i className="bi bi-box-arrow-left" aria-hidden="true" />
                        <span>{isLoading ? "Logging out..." : "Log out"}</span>
                    </button>
                </div>
            </aside>
        </>
    );
}

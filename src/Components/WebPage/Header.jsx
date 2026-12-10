"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
const navigation = [
  { label: "Home", href: "#home", active: true },
  { label: "Restaurants", href: "#restaurants" },
  { label: "Offers", href: "#offers" },
  { label: "Track Order", href: "#delivery-benefits" },
];

export default function Header() {
  const [searchValue, setSearchValue] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="site-header">
      <button
        className="mobile-menu-button"
        type="button"
        aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu-drawer"
        onClick={() => setMenuOpen((isOpen) => !isOpen)}
      >
        <i
          className={`bi ${menuOpen ? "bi-x-lg" : "bi-list"}`}
          aria-hidden="true"
        />
      </button>

      <a className="brand-lockup" href="#home" aria-label="FoodiGo home">
        <img
          className="brand-scooter"
          src="/2.png"
          alt=""
          width={70}
          height={70}
        />
        <img
          className="brand-wordmark"
          src="/1.png"
          alt="FoodiGo — Good food, fast delivery"
          width={190}
          height={48}
        />
      </a>

      <nav className="desktop-navigation" aria-label="Main navigation">
        {navigation.map(({ label, href, active }) => (
          <a
            className={`navigation-link${active ? " is-active" : ""}`}
            href={href}
            key={label}
          >
            {label}
          </a>
        ))}
      </nav>

      <button
        className={`mobile-menu-backdrop${menuOpen ? " is-open" : ""}`}
        type="button"
        tabIndex={menuOpen ? 0 : -1}
        aria-label="Close navigation menu"
        aria-hidden={!menuOpen}
        onClick={() => setMenuOpen(false)}
      />
      <aside
        className={`mobile-menu-drawer${menuOpen ? " is-open" : ""}`}
        id="mobile-menu-drawer"
        role="dialog"
        aria-label="Navigation menu"
        aria-modal={menuOpen}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="mobile-menu-heading">
          <a
            className="mobile-menu-brand"
            href="#home"
            aria-label="FoodiGo home"
            onClick={() => setMenuOpen(false)}
          >
            <img src="/2.png" alt="" width={42} height={42} />
            <img
              src="/1.png"
              alt="FoodiGo"
              width={132}
              height={42}
            />
          </a>
          <button
            className="mobile-menu-close"
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>
        <nav className="drawer-navigation" aria-label="Main navigation">
          {navigation.map(({ label, href, active }) => (
            <a
              className={`navigation-link${active ? " is-active" : ""}`}
              href={href}
              key={label}
              onClick={() => setMenuOpen(false)}
            >
              <span>{label}</span>
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </a>
          ))}
        </nav>
        <div className="mobile-menu-actions">
         
          <Link
            href="/login"
            className="button button-outline"
            onClick={() => setMenuOpen(false)}
          >
            Login
          </Link>

          <Link
            href="/register"
            className="button button-primary"
            onClick={() => setMenuOpen(false)}
          >
            Sign Up
          </Link>
         
          {/* <button
            className="button button-primary"
            type="button"
            onClick={() => setMenuOpen(false)}
          >
            Sign Up
          </button> */}
        </div>
      </aside>

      <div className="header-search-wrap">
        <div className="header-search">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            aria-label="Search food and restaurants"
            placeholder="Search for food, restaurants..."
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
          />
          <button
            className={`header-filter-button${suggestionsOpen ? " is-active" : ""}`}
            type="button"
            aria-label="Toggle popular search suggestions"
            aria-expanded={suggestionsOpen}
            onClick={() => setSuggestionsOpen((isOpen) => !isOpen)}
          >
            <i className="bi bi-sliders" aria-hidden="true" />
          </button>
        </div>
        {suggestionsOpen && (
          <div className="header-filter-popover" role="status">
            Popular searches: Burgers, Pizza, Biryani
          </div>
        )}
      </div>

      <div className="header-actions">
        <button
          className="cart-icon-button"
          type="button"
          aria-label="Shopping cart. Log in to start an order."
          title="Log in to start an order"
        >
          <i className="bi bi-cart3" aria-hidden="true" />
        </button>
        <Link
          href="/login"
          className="button button-outline header-login"
        >
          Login
        </Link>

        <Link
          href="/register"
          className="button button-primary header-signup"
        >
          Sign Up
        </Link>
      </div>
    </header>
  );
}

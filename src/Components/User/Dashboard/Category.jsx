"use client";

import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";
import { getAllCategories } from "@/redux/action/categoryAction";

export default function Category() {
    const dispatch = useDispatch();
    const scrollRef = useRef(null);

    const { categories = [], isFetching } = useSelector(
        (state) => state.categorystore
    );

    useEffect(() => {
        dispatch(getAllCategories());
    }, [dispatch]);

    const scroll = (direction) => {
        if (scrollRef.current) {
            const scrollAmount = 300;
            scrollRef.current.scrollBy({
                left: direction === "left" ? -scrollAmount : scrollAmount,
                behavior: "smooth",
            });
        }
    };

    if (isFetching || (!categories || categories.length === 0)) {
        if (!isFetching && (!categories || categories.length === 0)) {
            return null;
        }
        return (
            <section className="user-category-section">
                <div className="user-category-header">
                    <h2 className="user-category-title">Explore Categories</h2>
                </div>
                <div className="user-category-skeleton-wrapper">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
                        <div key={item} className="user-category-skeleton-item">
                            <div className="user-category-skeleton-circle"></div>
                            <div className="user-category-skeleton-text"></div>
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (!categories || categories.length === 0) {
        return null;
    }

    return (
        <section className="user-category-section">
            <div className="user-category-header">
                <h2 className="user-category-title">Explore Categories</h2>

                {categories.length > 5 && (
                    <div className="user-category-nav-btns">
                        <button
                            type="button"
                            className="user-category-nav-btn"
                            onClick={() => scroll("left")}
                            aria-label="Previous categories"
                        >
                            <i className="bi bi-chevron-left"></i>
                        </button>
                        <button
                            type="button"
                            className="user-category-nav-btn"
                            onClick={() => scroll("right")}
                            aria-label="Next categories"
                        >
                            <i className="bi bi-chevron-right"></i>
                        </button>
                    </div>
                )}
            </div>

            <div className="user-category-scroll-container" ref={scrollRef}>
                {categories.map((cat) => (
                    <Link
                        key={cat._id}
                        href={`/user/menu?category=${cat.slug || cat._id}`}
                        className="user-category-card"
                    >
                        <div className="user-category-image-wrap">
                            <img
                                src={cat.image || "/placeholder-food.png"}
                                alt={cat.name}
                                className="user-category-image"
                                loading="lazy"
                            />
                        </div>
                        <span className="user-category-name">{cat.name}</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

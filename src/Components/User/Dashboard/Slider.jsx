
"use client";

import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Link from "next/link";

import { fetchActiveSliders } from "@/redux/action/sliderAction";


export default function Slider() {
    const dispatch = useDispatch();

    const { activeSliders = [], isLoading } = useSelector(
        (state) => state.sliderstore
    );

    const [currentIndex, setCurrentIndex] = useState(0);

    // Fetch active sliders from database
    useEffect(() => {
        dispatch(fetchActiveSliders());
    }, [dispatch]);

    // Reset index if slider list changes
    useEffect(() => {
        setCurrentIndex(0);
    }, [activeSliders.length]);

    // Automatic slider
    useEffect(() => {
        if (activeSliders.length <= 1) return;

        const interval = setInterval(() => {
            setCurrentIndex((prev) =>
                (prev + 1) % activeSliders.length
            );
        }, 5000);

        return () => clearInterval(interval);
    }, [activeSliders.length]);

    const handlePrevious = () => {
        setCurrentIndex((prev) =>
            prev === 0 ? activeSliders.length - 1 : prev - 1
        );
    };

    const handleNext = () => {
        setCurrentIndex((prev) =>
            (prev + 1) % activeSliders.length
        );
    };

    // Loading state (Skeleton Loader matching Category & Products)
    if (isLoading || activeSliders.length === 0) {
        if (!isLoading && activeSliders.length === 0) {
            return null;
        }
        return (
            <div className="user-slider-section">
                <div className="user-slider-skeleton">
                    <div className="user-slider-skeleton-content">
                        <div className="user-slider-skeleton-badge"></div>
                        <div className="user-slider-skeleton-title"></div>
                        <div className="user-slider-skeleton-subtitle"></div>
                        <div className="user-slider-skeleton-btn"></div>
                    </div>
                </div>
            </div>
        );
    }

    // No active slider
    if (!activeSliders.length) {
        return null;
    }

    const slider = activeSliders[currentIndex];

    if (!slider) return null;

    return (
        <section className="user-slider-section">

            <div className="user-slider-container">

                {/* Slider Content */}
                <div className="user-slider-content">

                    <span className="user-slider-badge">
                        <i className="bi bi-stars"></i>
                        Special Offer
                    </span>

                    <h1>
                        {slider.title}
                    </h1>

                    <p>
                        {slider.description}
                    </p>

                    <div className="user-slider-buttons">
                        

                        <Link
                            href={slider.buttonLink || "/menu"}
                            className="user-slider-button1"
                        >
                             Explore Menu
                           
                        </Link>

                        <Link
                            href={slider.buttonLink || "/menu"}
                            className="user-slider-button2"
                        >
                            {slider.buttonText || "Order Now"}
                            <i className="bi bi-arrow-right"></i>
                        </Link>
                    </div>

                </div>

                {/* Slider Image */}
                <div className="user-slider-image-wrapper">
                    <img
                        src={slider.image}
                        alt={slider.title || "FoodiGo food offer"}
                        className="user-slider-image"
                    />
                </div>

                {/* Previous Button */}
                {/* {activeSliders.length > 1 && (
                    <button
                        type="button"
                        className="user-slider-arrow user-slider-prev"
                        onClick={handlePrevious}
                        aria-label="Previous slider"
                    >
                        <i className="bi bi-chevron-left"></i>
                    </button>
                )} */}

                {/* Next Button */}
                {/* {activeSliders.length > 1 && (
                    <button
                        type="button"
                        className="user-slider-arrow user-slider-next"
                        onClick={handleNext}
                        aria-label="Next slider"
                    >
                        <i className="bi bi-chevron-right"></i>
                    </button>
                )} */}

                {/* Slider Dots */}
                {activeSliders.length > 1 && (
                    <div className="user-slider-dots">

                        {activeSliders.map((item, index) => (
                            <button
                                key={item._id}
                                type="button"
                                className={`user-slider-dot ${currentIndex === index ? "active" : ""
                                    }`}
                                onClick={() => setCurrentIndex(index)}
                                aria-label={`Go to slider ${index + 1}`}
                            />
                        ))}

                    </div>
                )}

            </div>

        </section>
    );
}

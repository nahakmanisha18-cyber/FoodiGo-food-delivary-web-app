"use client";

import Header from "../../WebPage/Header";
import Hero from "../../WebPage/Hero";
import Category from "../../WebPage/Category";
import Restaurants from "../../WebPage/Restaurants";
import "./WebPage.css";
import PopularDishes from "../../WebPage/PopularDishes";
import OfferFooter from "../../WebPage/OfferFooter";

export default function WebPage() {
  return (
    <>
      <Header />

      <main className="web-page-content">
        <Hero />
        <Category />
        <PopularDishes />
        <Restaurants />
      </main>

      <OfferFooter />
    </>
  );
}
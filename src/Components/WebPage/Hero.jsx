
"use client";


export default function Hero() {
  return (
    <section className="foodigo-hero" id="home">
      <div className="hero-container">

        {/* LEFT CONTENT */}
        <div className="hero-content">

          <div className="hero-badge">
            <i className="bi bi-bicycle"></i>
            <span>GOOD FOOD, FAST DELIVERY</span>
          </div>

          <h1>
            Your cravings,
            <span> delivered!</span>
          </h1>

          <p className="hero-description">
            Discover delicious meals from your favourite
            restaurants and get them delivered to your door.
          </p>

          <div className="hero-buttons">
            <a href="#restaurants" className="hero-btn-primary">
              Order Now
              <i className="bi bi-arrow-right"></i>
            </a>

            <a href="#restaurants" className="hero-btn-secondary">
              Explore Restaurants
            </a>
          </div>

          {/* HERO STATS */}
          <div className="hero-stats">

            <div className="hero-stat">
              <div className="stat-icon">
                <i className="bi bi-shop"></i>
              </div>
              <div>
                <h3>500+</h3>
                <p>Restaurants</p>
              </div>
            </div>

            <div className="stat-divider"></div>

            <div className="hero-stat">
              <div className="stat-icon">
                <i className="bi bi-bicycle"></i>
              </div>
              <div>
                <h3>30 min</h3>
                <p>Fast Delivery</p>
              </div>
            </div>

            <div className="stat-divider"></div>

            <div className="hero-stat">
              <div className="stat-icon">
                <i className="bi bi-star"></i>
              </div>
              <div>
                <h3>4.8</h3>
                <p>Customer Rating</p>
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT FOOD IMAGE */}
        <div className="hero-image-area">

          <div className="hero-green-shape"></div>
          <div className="hero-orange-shape"></div>
          <div className="hero-min-green-shape"></div>

          <div className="hero-food-image">
            <img
              src="/hero.png"
              alt="Delicious FoodiGo pizza"
              width={750}
              height={650}
              fetchPriority="high"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

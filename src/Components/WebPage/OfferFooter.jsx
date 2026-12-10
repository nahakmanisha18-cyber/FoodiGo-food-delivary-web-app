const benefits = [
  {
    icon: "bi-scooter",
    title: "Fast Delivery",
    description: "At your door in no time",
  },
  {
    icon: "bi-shield-check",
    title: "Secure Payments",
    description: "Safe and easy checkout",
  },
  {
    icon: "bi-star",
    title: "Top Restaurants",
    description: "Only the best for you",
  },
  {
    icon: "bi-headset",
    title: "24/7 Support",
    description: "We're here to help",
  },
];

const socialLinks = [
  { label: "Facebook", icon: "bi-facebook", href: "https://www.facebook.com/" },
  { label: "Instagram", icon: "bi-instagram", href: "https://www.instagram.com/" },
  { label: "X", icon: "bi-twitter-x", href: "https://x.com/" },
  { label: "YouTube", icon: "bi-youtube", href: "https://www.youtube.com/" },
];

export default function OfferFooter() {
  return (
    <>
      <section className="offer-section" id="offers" aria-labelledby="offer-title">
        <div className="offer-copy">
          <span className="offer-label">SPECIAL OFFER</span>
          <h2 id="offer-title">
            Up to <strong>50% OFF</strong>
          </h2>
          <p>on your first order</p>
        </div>

        <svg
          className="offer-doodle"
          viewBox="0 0 180 72"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M5 56C45 56 50 16 108 28"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />
          <path
            d="m101 17 13 10-13 9"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <a className="offer-button" href="#popular-dishes">
          Order Now <i className="bi bi-arrow-right" aria-hidden="true" />
        </a>

        <div className="offer-food-art" aria-hidden="true">
          <img src="/pizza.png" alt="" />
        </div>
        <span className="offer-spark offer-spark-one" aria-hidden="true">
          ✦
        </span>
        <span className="offer-spark offer-spark-two" aria-hidden="true">
          ✧
        </span>
      </section>

      <section
        className="service-benefits"
        id="delivery-benefits"
        aria-label="FoodiGo service benefits"
      >
        {benefits.map((benefit) => (
          <div className="service-benefit" key={benefit.title}>
            <span className="benefit-icon">
              <i className={`bi ${benefit.icon}`} aria-hidden="true" />
            </span>
            <span className="benefit-copy">
              <strong>{benefit.title}</strong>
              <small>{benefit.description}</small>
            </span>
          </div>
        ))}
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <a className="footer-brand" href="#home" aria-label="FoodiGo home">
            <img className="footer-scooter" src="/2.png" alt="" />
            <span className="footer-brand-copy">
              <span className="footer-brand-name">
                Foodi<strong>Go</strong>
              </span>
              <span className="footer-brand-tagline">GOOD FOOD · FAST DELIVERY</span>
            </span>
          </a>

          <nav className="footer-links" aria-label="Footer navigation">
            <a href="#home">About Us</a>
            <a href="#delivery-benefits">Help</a>
            <a href="#offers">Offers</a>
            <a href="#popular-dishes">Popular Dishes</a>
          </nav>

          <nav className="footer-socials" aria-label="Social media">
            {socialLinks.map((social) => (
              <a
                href={social.href}
                key={social.label}
                aria-label={social.label}
                target="_blank"
                rel="noreferrer"
              >
                <i className={`bi ${social.icon}`} aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© 2026 FoodiGo. All rights reserved.</span>
          <span className="footer-tagline">
            Eat Good <i className="bi bi-heart-fill" aria-hidden="true" /> Live Good
          </span>
        </div>
      </footer>
    </>
  );
}

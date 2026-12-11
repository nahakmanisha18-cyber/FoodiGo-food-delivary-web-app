# FoodiGo

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-JSX-F7DF1E?logo=javascript&logoColor=black)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%209-47A248?logo=mongodb&logoColor=white)

FoodiGo is a full-stack food ordering and delivery web application built with the Next.js App Router. Customers can browse the menu, customize dishes, check delivery availability by PIN code, pay by Cash on Delivery or Razorpay, and follow their orders through in-app notifications. Administrators manage the catalog, sliders and delivery areas, and review sales analytics.

**Repository:** [nahakmanisha18-cyber/FoodiGo-food-delivary-web-app](https://github.com/nahakmanisha18-cyber/FoodiGo-food-delivary-web-app)

## Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [Checkout and Payments](#checkout-and-payments)
- [Notifications](#notifications)
- [Application Routes](#application-routes)
- [API Reference](#api-reference)
- [Project Structure](#project-structure)
- [Security Notes](#security-notes)
- [Known Limitations](#known-limitations)
- [Screenshots](#screenshots)
- [Author](#author)

## Features

### Customer

- Email/password registration and login, plus Google sign-in
- Menu and category browsing with product details
- Product customization with variants (sizes) and add-ons
- Cart drawer and cart page with stock-aware quantities
- Delivery availability check by 6-digit PIN code
- Saved delivery addresses and order summary at checkout
- Cash on Delivery and Razorpay (Test Mode) payments
- Order history and profile management, including password change
- Notification bell with unread count, mark as read and mark all as read

### Admin

- Dashboard analytics for 7-day and 30-day periods
- Product management, including variants and add-ons from the product form
- Category, slider and delivery area management
- Registered user list with filters
- Admin search and profile management
- API for updating order status, which notifies the customer (no admin screen yet)

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19 |
| Language | JavaScript / JSX |
| Database | MongoDB with Mongoose 9 |
| State and HTTP | Redux Toolkit, React Redux, Axios |
| Authentication | JSON Web Tokens, bcryptjs, Google Identity (`@react-oauth/google`, `google-auth-library`) |
| Payments | Razorpay |
| Image hosting | Cloudinary (unsigned upload) |
| UI | Bootstrap 5, Bootstrap Icons, Font Awesome (CDN), Roboto (Google Fonts) |

## Getting Started

### Prerequisites

- Node.js 22 or later and npm
- A MongoDB database (local or MongoDB Atlas)
- Optional: a Google OAuth web client ID for Google sign-in
- Optional: Razorpay **Test Mode** keys for online payments

### Installation

1. Clone the repository and enter the project folder.

   ```bash
   git clone https://github.com/nahakmanisha18-cyber/FoodiGo-food-delivary-web-app.git
   cd FoodiGo-food-delivary-web-app
   ```

2. Install dependencies.

   ```bash
   npm install
   ```

3. Create `.env.local` in the project root and add your values (see [Environment Variables](#environment-variables)).

4. Start the development server.

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

### First-time setup

There is no seed script or admin sign-up page.

1. Register an account at `/register`.
2. In MongoDB, set that document's `role` field in the `users` collection to `"admin"`.
3. Log out and log in again so the new token carries the admin role.
4. In the admin panel, add categories, products, sliders and at least one active delivery area. Checkout only works for addresses whose PIN code matches an active area.

Use a separate account to test the customer flow, because admin accounts cannot place orders.

### Image uploads

The Cloudinary cloud name and upload preset are set directly in `src/service/imageUpload.js`. If you fork the project, replace them with your own Cloudinary account and an unsigned upload preset.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server (Webpack) |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |

No lint or test scripts are defined.

## Environment Variables

```env
MONGO_URI=
JWT_SECRET=
GOOGLE_CLIENT_ID=
NEXT_PUBLIC_GOOGLE_CLIENT_ID=
RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=
```

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Signs and verifies session tokens; use a long random value |
| `GOOGLE_CLIENT_ID` | Only for Google sign-in | Server-side verification of Google ID tokens |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Only for Google sign-in | Browser sign-in button; same client ID as above |
| `RAZORPAY_KEY_ID` | Only for online payments | Must start with `rzp_test_` |
| `RAZORPAY_KEY_SECRET` | Only for online payments | Server-side API calls and signature verification |

For Google sign-in, add `http://localhost:3000` to the OAuth client's authorized JavaScript origins.

**Never commit `.env`, `.env.local` or any secret to GitHub.** Variables prefixed with `NEXT_PUBLIC_` are visible in the browser, so never use that prefix for a secret.

## Authentication

- Passwords are hashed with bcrypt and must be at least 8 characters at registration.
- Email/password and Google login both issue a JWT valid for 7 days.
- The token is stored in the `TOKEN` cookie, which is `HttpOnly`, `SameSite=Lax`, and `Secure` in production.
- API handlers also accept an `Authorization: Bearer <token>` header.
- Roles are `user` and `admin`. The customer and admin layouts check the role and account status against the database.
- Google sign-in requires a verified email. It links to an existing account with the same email without changing that account's role or password.

## Checkout and Payments

The server rebuilds each order from the database. It re-checks product availability, stock, selected options, prices, delivery area, minimum order amount and free-delivery threshold. Currency is INR.

**Cash on Delivery:** `POST /api/orders/cod` creates the order with status `placed` and payment status `pending`.

**Razorpay:**

1. `POST /api/payment/create-order` saves a `pending_payment` order and creates the matching Razorpay order.
2. The customer pays through Razorpay Checkout in the browser.
3. `POST /api/payment/verify` verifies the HMAC SHA-256 signature and compares the payment, amount and currency with Razorpay's records.
4. `POST /api/payment/reconcile` checks an interrupted or uncertain payment before a retry is allowed.

Checkout request IDs and unique database indexes guard against duplicate orders. Live Razorpay keys are rejected by the server.

Order statuses: `pending_payment`, `placed`, `preparing`, `out_for_delivery`, `delivered`, `cancelled`.

## Notifications

Notifications are stored in MongoDB and shown from the customer header.

| Event | Trigger |
| --- | --- |
| Order placed (COD) | COD order created |
| Payment successful and order placed | Razorpay payment confirmed |
| Confirmed, preparing, out for delivery, delivered, cancelled | Admin status API |

Order and payment notifications use unique event keys, so retried requests do not create duplicates. Order-related notifications link to `/user/orders`.

To update a status, send this request as a signed-in admin:

```http
PATCH /api/admin/orders/{orderId}/status
Content-Type: application/json

{ "orderStatus": "preparing" }
```

Accepted values are `placed`, `preparing`, `out_for_delivery`, `delivered` and `cancelled`.

## Application Routes

| Route | Description |
| --- | --- |
| `/` | Landing page; signed-in users are redirected to their area |
| `/login`, `/register` | Login and registration |
| `/user` | Customer dashboard |
| `/user/menu` | Food menu |
| `/user/productDetail/[id]` | Product details and options |
| `/user/cart` | Shopping cart |
| `/user/checkout` | Checkout |
| `/user/orders` | Order history |
| `/user/profile`, `/user/profile/form` | Customer profile and editing |
| `/user/wishlist` | Placeholder page |
| `/admin` | Admin dashboard |
| `/admin/products`, `/admin/products/form` | Products |
| `/admin/categories`, `/admin/categories/form` | Categories |
| `/admin/slider`, `/admin/slider/form` | Sliders |
| `/admin/delivery-area`, `/create`, `/edit/[id]` | Delivery areas |
| `/admin/users` | Users |
| `/admin/profile`, `/admin/profile/form` | Admin profile |

## API Reference

All handlers are in `src/app/api`.

### Public and authentication

| Method | Endpoint |
| --- | --- |
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/google`, `/api/auth/logout` |
| GET | `/api/admin/category/all` (non-admins see active categories only) |
| GET | `/api/admin/product/all` (non-admins see available products only) |
| GET | `/api/admin/product/details/[id]` (ID or slug) |
| GET | `/api/productOption/details/[productId]` |
| GET | `/api/slider/active` |
| GET | `/api/delivery-area/check?pincode=XXXXXX` |

### Signed-in customer

| Method | Endpoint |
| --- | --- |
| GET | `/api/cart/get` |
| POST | `/api/cart/create` |
| PUT | `/api/cart/update/[itemId]` |
| DELETE | `/api/cart/delete/[itemId]` |
| POST | `/api/orders/cod` |
| POST | `/api/payment/create-order`, `/api/payment/verify`, `/api/payment/reconcile` |
| GET | `/api/user/orders`, `/api/user/profile/get` |
| PATCH | `/api/user/profile/update/[id]`, `/api/user/profile/password` |
| GET | `/api/notification/all` |
| POST | `/api/notification/create` (general notifications for oneself only) |
| PATCH | `/api/notification/read/[id]`, `/api/notification/read-all` |

### Admin only

| Method | Endpoint |
| --- | --- |
| GET | `/api/admin/dashboard?period=7d` or `30d`, `/api/admin/search?q=` |
| POST | `/api/admin/{category,product,productOption,slider}/create` |
| PUT | `/api/admin/{category,product,productOption}/edit/[id]` |
| GET | `/api/admin/product/edit/[id]`, `/api/admin/slider/edit/[id]` |
| PATCH | `/api/admin/slider/edit/[id]` |
| DELETE | `/api/admin/{category,product,productOption,slider}/delete/[id]` |
| GET | `/api/admin/productOption/all`, `/api/admin/slider/all`, `/api/admin/users/all` |
| GET, PATCH | `/api/admin/profile/get` (GET), `/api/admin/profile/update` and `/password` (PATCH) |
| PATCH | `/api/admin/orders/[id]/status` |
| GET | `/api/delivery-area/all`, `/api/cart/getall` |
| POST | `/api/delivery-area/create` |
| PUT | `/api/delivery-area/update/[id]` |
| DELETE | `/api/delivery-area/delete/[id]` |

## Project Structure

```text
src/
├── app/
│   ├── api/            # API route handlers
│   ├── admin/          # Admin pages
│   ├── user/           # Customer pages
│   ├── login/
│   ├── register/
│   └── web/            # Public site layout
├── Components/
│   ├── Admin/
│   ├── Common/
│   ├── Providers/      # Google OAuth provider
│   ├── User/
│   ├── WebPage/        # Landing page sections
│   └── page/           # Login, register and landing page views
├── lib/                # Database, auth, checkout and payment helpers
│   └── model/          # Mongoose models
├── redux/
│   ├── action/
│   ├── slice/
│   └── store.js
├── service/            # Image upload
└── util/               # Validation
```

The `@/` import alias points to `src/`.

## Security Notes

- Keep secrets in `.env.local` or your hosting provider's environment settings.
- If a secret is ever committed, rotate it immediately. Deleting the file does not remove it from Git history.
- Order totals and payment results are validated on the server, not taken from the client.
- Admin APIs check the role stored in the JWT, so a role change or block may not affect API access until the token expires.
- Restrict the Cloudinary unsigned upload preset (file type and size) because it is usable from the browser.

## Known Limitations

- No admin screen for managing orders; status changes use the API.
- Stock is validated for carts and checkout but is not reduced after an order.
- Razorpay runs in Test Mode only, with no webhook or refund handling.
- COD orders have no flow for marking payment as received.
- The wishlist page is a placeholder.
- No automated tests.

## Screenshots

Screenshots will be added later.

## Author

**Manisha Nahak**  
GitHub: [nahakmanisha18-cyber](https://github.com/nahakmanisha18-cyber)

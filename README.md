# FoodiGo

FoodiGo is a food-ordering and delivery application built with Next.js. Customers can browse the menu, configure products, manage a cart, check out, and view orders. Admins can manage catalog and delivery data and review dashboard metrics.

## Features

- Customer registration, login, and Google sign-in.
- Menu browsing, product details, product options, and stock-aware cart quantities.
- Cart drawer and dedicated cart page, with an order summary.
- Checkout at `/user/checkout`, plus customer order history.
- Cash on Delivery order flow and Razorpay payment APIs.
- Database-based customer notifications for order and payment updates.
- Notification bell with unread count, notification dropdown, and read/read-all actions.
- Admin pages for products, categories, product options, sliders, users, delivery areas, and dashboard analytics.
- Protected customer and admin areas using the existing JWT authentication flow.
- Responsive interface styled with Roboto.

## Tech Stack

- Next.js App Router and React
- JavaScript / JSX
- MongoDB with Mongoose
- Redux Toolkit and React Redux
- Axios
- JWT authentication
- Razorpay
- Bootstrap, Bootstrap Icons, and React Icons

## Requirements

- Node.js and npm
- MongoDB connection string
- Google OAuth credentials for Google sign-in (optional)
- Razorpay credentials for online payments (optional for local development without online payment)

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root and configure the variables below.

3. Start the development server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

Available package scripts:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server using Webpack |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server after building |

## Environment Variables

Set these in `.env.local`. Do not commit credentials or secret values.

| Variable | Required | Used for |
| --- | --- | --- |
| `MONGO_URI` | Yes | MongoDB connection |
| `JWT_SECRET` | Yes | Signing and verifying authentication tokens |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Server-side Google credential verification |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | For Google sign-in | Google sign-in client configuration |
| `RAZORPAY_KEY_ID` | For Razorpay | Razorpay order creation and client payment setup |
| `RAZORPAY_KEY_SECRET` | For Razorpay | Server-side Razorpay request signing and payment verification |

Example template (replace the placeholder values locally):

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/foodigo
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_CLIENT_ID=your-google-client-id
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-client-id
RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

Only configure the Google and Razorpay variables when using those integrations. Never expose `JWT_SECRET`, `MONGO_URI`, or `RAZORPAY_KEY_SECRET` through a `NEXT_PUBLIC_` variable.

## Application Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page; directs signed-in users to their respective area |
| `/login` | Sign in |
| `/register` | Create an account |
| `/user` | Customer home |
| `/user/menu` | Browse menu and products |
| `/user/productDetail/[id]` | View a product and its options |
| `/user/cart` | Full cart page |
| `/user/checkout` | Customer checkout |
| `/user/orders` | Customer order history |
| `/user/profile` | Customer profile |
| `/admin` | Admin dashboard |

The customer area requires a valid user session. Admin pages and APIs have their own role checks.

## API Overview

API route handlers are in `src/app/api` and use the Next.js App Router. Main route groups include:

- `/api/auth/*` — registration, login, logout, and Google sign-in.
- `/api/cart/*` — create, retrieve, update, and delete cart items.
- `/api/orders/cod` and `/api/user/orders` — COD order creation and customer orders.
- `/api/payment/create-order`, `/api/payment/verify`, and `/api/payment/reconcile` — Razorpay payment flow.
- `/api/notification/all`, `/api/notification/read/[id]`, and `/api/notification/read-all` — authenticated customer notifications.
- `/api/admin/orders/[id]/status` — protected admin order-status updates and status notifications.
- `/api/admin/*` — admin dashboard and catalog, user, and profile operations.
- `/api/delivery-area/*` — delivery-area management and availability checks.
- `/api/productOption/details/[productId]` and `/api/slider/active` — public product-option and active-slider data.

Protected handlers use the project's JWT verification helpers and database models. Order totals and payment status should be validated by the server; do not rely on client-submitted totals.

## Notification System

FoodiGo stores customer notifications in MongoDB. Notifications are created automatically after successful order and payment operations; the frontend does not create order or payment notifications.

Automatic notification events include:

- COD order placed
- Razorpay payment successful
- Razorpay order placed
- Order confirmed
- Order preparing
- Out for delivery
- Delivered
- Cancelled

Notification records include a unique event key. The event key prevents duplicate notifications when an API is retried or an order status is updated repeatedly.

The customer notification UI is available in the user dashboard header:

- Bell icon with unread count
- Notification dropdown
- Read/unread styling
- Mark a notification as read
- Mark all notifications as read
- Links for order-related notifications to `/user/orders`

Notification Redux state is registered under `notificationstore`. It provides notifications, unread count, loading/error state, pagination, and read-action state.

## Project Structure

```text
src/
├── app/
│   ├── api/                 # App Router API handlers
│   ├── admin/               # Admin routes
│   ├── user/                # Customer routes, including checkout
│   ├── login/
│   ├── register/
│   └── web/                 # Public storefront layout
├── Components/
│   ├── Admin/
│   ├── Common/
│   ├── User/
│   └── WebPage/
├── lib/
│   ├── model/               # Mongoose models
│   └── *.js                 # Database, auth, pricing, and payment helpers
├── redux/
│   ├── action/
│   ├── slice/
│   └── store.js
├── service/
└── util/
```

The `@/` import alias points to `src/`.

## Build

```bash
npm run build
npm run start
```

The package currently does not define dedicated lint or test scripts.

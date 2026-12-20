# CaterPro (Client)

CaterPro is an online catering service management platform. Customers explore catering packages, request bookings for their events and pay after the service is completed. Catering managers publish packages and run their events. An admin manages the whole platform.

This repository contains the **Next.js client**. The Express API lives in a separate repository: `caterpro-server`.

## Live URL
- Client: https://caterpro-client-seven.vercel.app
- Server API: https://caterpro-server-blush.vercel.app
## Purpose

Booking food for weddings, birthdays and corporate events usually means calling several caterers, comparing menus and negotiating prices. CaterPro brings everything into one place with fixed per person prices, clear menus and an organised booking flow.

## Key features

**Roles**
- Customer, Catering Manager and Admin dashboards with role based access control.
- New users are customers. Only an admin can promote someone to manager or admin.

**Authentication**
- Email and password registration with validation, and Google sign in (BetterAuth with the MongoDB adapter).
- JWT tokens are sent to the Express API and verified there with the BetterAuth JWKS endpoint.

**Packages**
- Public package listing with search, category filter, price range, price sorting and pagination, all handled by backend queries.
- Package details with the full menu grouped by food type.

**Bookings and payments**
- The server calculates the total (price per person x guests). The client can never set the price.
- Event workflow: Pending, Confirmed, Preparation, In Progress, Completed.
- Pay after service: Stripe checkout opens only for completed bookings, and the payment is marked Paid only after server side verification. Duplicate payments are blocked.

**Dashboards**
- Statistics, monthly revenue and status charts built with MongoDB aggregation pipelines.
- Manager: package CRUD with menu items, booking requests, events, payments.
- Admin: managers, customers, packages, categories, bookings and transactions.

**Extras**
- CaterPro Assistant, an AI chatbot (Gemini) that recommends packages from real database data.
- Customer reviews shown as testimonials on the home page.
- Responsive design, Motion animations, loading skeletons, toast messages, custom 404 and unauthorized pages.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS, BetterAuth, Motion, MongoDB, Express.js, Stripe, Google Gemini.

## npm packages used

- next, react, react-dom
- better-auth
- mongodb
- motion
- react-hot-toast
- react-icons
- recharts
- tailwindcss, @tailwindcss/postcss
- typescript, eslint, eslint-config-next, @types/node, @types/react, @types/react-dom


## Run locally

```bash
npm install
npm run dev
```

The app runs on http://localhost:3000 and expects the server on http://localhost:5000.
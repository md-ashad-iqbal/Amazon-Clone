# KGN GARMENTS — Premium Jeans E-Commerce Platform

Full-stack denim & jeans e-commerce storefront and Admin Dashboard built with **React, TypeScript, Vite, Tailwind CSS, Express, and MongoDB (Mongoose)**.

## Business Details
- **Store:** KGN GARMENTS
- **Address:** Muradi Road, Batla House, Okhla, New Delhi, Delhi 110025, India
- **WhatsApp Support:** `+91 7838359013`

## Features
- **Six Exclusive Jeans Categories:** Wide Leg Jeans, Bootcut Jeans, Straight Fit Jeans, Relaxed Fit Jeans, Baggy Jeans, and Slim Fit Jeans — each with dedicated category banners, strict category filtering, colour & size filters, and 36 initial sample listings.
- **9 Denim Colours & Waist Sizes 28–38:** Sky Blue, Light Blue, Classic Blue, Dark Blue, Black, Faded Black, Dusty Black, Grey, and Washed Blue.
- **Advanced Image Gallery & Zoom:** Click-to-enlarge full-screen viewer, +/- zoom controls, mouse-wheel zoom on desktop, mobile pinch-to-zoom & double-tap zoom, and multi-image angle navigation.
- **Protected Admin Dashboard (`/admin`):**
  - Role-protected authentication (`/admin/login`) with bcrypt password hashing and JWT.
  - Add, edit, delete, publish/unpublish products, bulk price adjustments (% or flat ₹), colour & size management.
  - Multi-image upload with client-side compression stored persistently in MongoDB (`/api/media/:id`).
  - Category description & image management, inline inventory stock updates & low-stock alerts, order status management, customer & WhatsApp enquiry tracking, analytics overview, and store settings.
- **WhatsApp Automation & Google Maps:** Floating WhatsApp button, product-specific pre-filled messages (name, category, colour, size), embedded Google Maps, and Get Directions links.

## Local Development

1. Copy `.env.example` to `.env` and set your environment variables:
   - `MONGODB_URI` (MongoDB Atlas connection string — required for persistent database & uploaded images in production)
   - `JWT_SECRET` (strong random secret)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (initial admin account credentials)
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run backend API and frontend dev server:
   ```bash
   npm run server
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

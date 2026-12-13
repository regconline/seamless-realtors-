# Seamless Realtors by Hamilton Saba

Premium real estate website: Next.js 14 (App Router), TypeScript, Tailwind CSS, PostgreSQL with Drizzle ORM.

## What works today (no database)
- All public pages: Home, Properties (search, filters, sort, grid/list, pagination), property detail pages, Buy, Rent, Sell, About, Contact, Privacy, Terms.
- Nine clearly labelled **demonstration listings** (not indexed by search engines).
- Every form validates and, with no database or email configured, hands the enquiry to WhatsApp (084 810 9428) with the details pre-filled, so no lead is lost.
- SEO: per-page metadata, Open Graph, canonical URLs, sitemap.xml, robots.txt, Schema.org `RealEstateAgent` and `RealEstateListing`.

## Activating the database, admin dashboard and email
1. Create a PostgreSQL database (Supabase or Neon) and set `DATABASE_URL`, `DIRECT_URL` and `AUTH_SECRET` in Vercel.
2. Run `npm run db:migrate`, then `ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run db:seed`.
3. Optional: `RESEND_API_KEY` for email notifications, `BLOB_READ_WRITE_TOKEN` (Vercel Blob) for photo uploads.
4. Sign in at `/admin`.

Admin features: dashboard counts; add, edit, delete, publish, feature and change the status of properties (sold, rented, under offer); images and amenities; enquiries and viewing requests with status, assignment, follow-up dates and notes; seller submissions (never auto-published); testimonials with approval; website content, contact details and SEO; users with Super Administrator, Administrator and Agent roles (agents see only their own listings).

## Before launch
Replace demonstration listings, add Hamilton Saba's verified biography and portrait, confirm the office address, and have the Privacy Policy and Terms reviewed.

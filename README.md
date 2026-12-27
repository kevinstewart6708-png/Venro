# VÉNRO — Beyond the Ordinary

A premium fashion-commerce storefront built with Next.js, React Three Fiber, PostgreSQL (Neon), Cloudinary and Paystack.

## What is implemented

- Editorial storefront with Bodoni Moda / Manrope typography and responsive layouts.
- React Three Fiber runway hero with an animated 3D mannequin and procedural runway lighting.
- Database-backed shop catalogue, category/search filters, sorting and product detail pages.
- Guest cart persisted in the development PostgreSQL database.
- Paystack transaction initialization, server-side verification and signed webhook handler.
- Protected admin sign-in using scrypt password hashes and signed, HTTP-only session cookies.
- Admin dashboard with live development database counts.
- Product creation, individual price research status, product identity verification, inventory updates and Cloudinary image upload.
- Order status management, coupon creation/activation and campaign drafting/publishing.
- PWA manifest, offline fallback, service worker, sitemap and robots rules.
- Health endpoint at `/api/health`.

## Local development

1. Install Node.js 22 or later.
2. Copy `.env.example` to `.env.local`.
3. Configure a **development** Neon connection string, Cloudinary credentials and admin environment values.
4. Install and run:

```bash
npm install
npm run dev
```

## Admin setup

Generate a password hash locally (never send your password to ChatGPT):

```bash
ADMIN_PASSWORD='use-a-strong-unique-password' npm run admin:hash
```

Copy the resulting `scrypt$...` string into `ADMIN_PASSWORD_HASH`, set `ADMIN_EMAIL`, and set `ADMIN_SESSION_SECRET` to a random secret with at least 32 characters.

Open `/admin-login` to sign in. Admin routes check the signed server-side session; product, inventory, order, coupon, campaign and image mutations are server-authorized.

## Product identity and price verification

- New products start as drafts, with zero stock and an unverified price.
- Existing imported catalogue records remain drafts.
- Do not publish a product until its exact identity and its own comparable market price have been checked.
- A verified price requires a source URL and research notes.
- Fixed prices are stored in minor units (kobo); the admin editor accepts Naira.
- The shop only shows products with active publication status and an active variant with a price.
- Product image uploads require Cloudinary configuration.

The individual price-review columns are documented in `migrations/001_individual_price_verification.sql`. The asset category correction is documented in `migrations/002_correct_jersey_asset_categories.sql`. These migrations were applied to the VÉNRO development branch only.

## Payments

Configure `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` in the deployment environment. Set the Paystack webhook URL to:

```
https://YOUR_DOMAIN/api/paystack/webhook
```

The server initializes transactions, verifies successful payments directly with Paystack, checks the amount and currency against the stored order, and validates webhook signatures. A verified payment with a stock conflict is flagged for manual inventory review rather than silently overselling.

## Render deployment

The repository includes `render.yaml`. Create a Render Web Service from this repository and configure the environment variables from `.env.example` in the Render dashboard. Use the Neon **development** connection for preview/testing. Do not point the service at production until the application has been reviewed and tested.

## Important deployment requirements

- Configure the correct production domain in `NEXT_PUBLIC_SITE_URL`.
- Rotate any credentials that have previously been exposed in chat or logs before deployment.
- Add Paystack live credentials only in Render's secret environment settings.
- Add Cloudinary API credentials only in Render's secret environment settings.
- Configure a secure admin email, password hash and random session secret.
- Run a complete preview deployment and payment test before enabling live sales.
- No production database or production payment credentials are included in this repository.

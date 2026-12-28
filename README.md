# VÉNRO — Beyond the Ordinary

A premium fashion-commerce storefront built with Next.js, React Three Fiber, Neon PostgreSQL, Cloudinary and Paystack.

## Product experience

- Bespoke editorial direction: obsidian, chrome, ice white and volt; Bodoni Moda display paired with Manrope.
- Interactive 3D runway hero showcasing floating product objects (sneaker, jersey and football), lighting and pointer-responsive movement.
- Dedicated horizontal product runway: swipe or scroll sideways through the collection while the 3D objects track horizontal progress; the surrounding page remains normally vertically scrollable. Verified, published catalogue products can appear with their own product photography; the runway falls back to a clearly labelled 3D collection preview while the catalogue remains unpublished.
- Editorial loading experience, smooth route-entry transitions, reduced-motion support and mobile-optimised sticky product actions.
- Private recently viewed history and a saved-pieces shortlist stored on the shopper's device.\n- Expanded catalogue discovery: full-text-in-catalogue search across names, categories and descriptions, category and Naira price filters, in-stock filtering, sorting and reset controls.\n- Curated related-product recommendations and product-specific size/fit guide dialogs when verified guidance is available.\n- Customer-visible order event timeline with carrier and tracking reference maintained by the admin team.\n- VÉNRO membership: Foundation, Motion and Icon tiers; one loyalty point per ₦1,000 of verified paid order value, with idempotent ledger entries.
- Full-screen product image zoom, visible size/colour availability, live shopping-bag count and an animated full-screen mobile navigation with live bag quantity.
- Product-specific material, fit, size, care and provenance panels, shown only when confirmed details have been entered.
- Verified-purchase reviews submitted from delivered orders, one review per customer/product, queued for admin moderation and published only after approval.
- Responsive storefront, curated featured-product section, catalogue search/filter/sort, product detail and variant-specific pricing.
- Guest shopping bag backed by PostgreSQL, stock checks, delivery-zone pricing, discount validation and Paystack checkout.
- Customer registration/sign-in through Neon Managed Auth, private order history and order detail pages.
- PWA manifest, safe offline fallback, sitemap, robots and a database health endpoint.

## Operations

- Protected admin sign-in with scrypt password hashes and signed HTTP-only session cookies.
- Product creation and editing, per-product identity checks, individual price research workflow, size/colour variant studio, inventory, Cloudinary media upload and primary-image selection. Admin order detail also records the delivery carrier and shipment tracking number, which are shown in the customer's private order timeline. The dedicated Admin → Media Library supports multi-image uploads, per-product assignment, upload progress, searchable catalogue media and primary-image selection; uploads use the authenticated server-side Cloudinary API and save the asset public ID and delivery URL in PostgreSQL. The admin catalogue has live search, category and review filters, sortable prices, comparator links and editable Naira prices. Changing an approved price or its evidence automatically returns it to research and disables that variant until it is reviewed again.
- Order management with guarded partial/full Paystack refunds and refund webhooks, customer directory, coupon creation/activation, campaign drafts, payment ledger, delivery-zone controls, analytics, team access and store profile settings. Customer review submission is available only after a successful payment and delivered order; submissions remain pending until approved in Admin → Reviews.
- Revenue reporting is based on successful payment records, not unverified order states.
- Product publication is blocked unless the exact product identity and its own researched price are verified.

## Development setup

1. Use Node.js 22 or later.
2. Copy `.env.example` to `.env.local`.
3. Use the VÉNRO **development** Neon branch; never point a preview at production.
4. Configure:
   - `DATABASE_URL` — development branch connection string.
   - `NEON_AUTH_BASE_URL` and a random `NEON_AUTH_COOKIE_SECRET` (32+ characters).
   - `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.
   - Admin values described below.
   - `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` when enabling checkout.
5. Install and run:

```bash
npm install
npm run dev
```

## Admin setup

Generate the password hash locally; never send your password to ChatGPT or commit it:

```bash
ADMIN_PASSWORD='use-a-strong-unique-password' npm run admin:hash
```

Set the resulting `scrypt$...` value as `ADMIN_PASSWORD_HASH`, set `ADMIN_EMAIL`, and set `ADMIN_SESSION_SECRET` to a separate random secret with at least 32 characters.

Open `/admin-login`. Admin pages and mutation APIs independently verify the signed server-side session.

## Product identity and pricing

- The development catalogue contains 129 draft product records and 132 size/colour variants, built from the 105 original images plus 24 individual product crops separated from assortment photos.
- All 105 development product images have been transferred to Cloudinary; the development database now points to their Cloudinary delivery URLs.
- 127 variants across 124 products have individual Nigerian market comparators, source URLs and item-specific notes. Five composite source-image records remain unpriced or held; one crowded ball image needs clean single-product photos. All products remain unpublished and every candidate price is awaiting admin approval.
- Each product has its own suggested Naira price and comparator record; some comparators are close category/team references rather than exact same-model matches. Do not treat suggested retail as supplier cost, a sourcing quote or proof of branded authenticity. Confirm the exact item, supplier, quality grade, landed cost and final retail price in Admin before publication.
- A price can be marked verified only with an exact identity match, individual price, public source URL and research notes.
- Prices are stored in minor units (kobo); the admin editor accepts Naira.
- Storefront, cart and checkout queries all enforce both identity verification and price verification, even if a database record is manually changed.

## Database migrations

SQL files are in `migrations/`:

- `001_individual_price_verification.sql` — identity and individual price-review fields.
- `002_admin_operations.sql` — review, shipping-zone and store-settings tables.
- `002_correct_jersey_asset_categories.sql` — catalog category correction for the identified jersey asset.
- `003_checkout_discounts.sql` — order coupon-code tracking.
- `004_product_media.sql` — product image ordering index.
- `005_paystack_refunds.sql` — auditable partial/full refund ledger.
- `006_customer_email_identity.sql` — unique case-insensitive customer email identity.
- `007_product_information.sql` — supplier-confirmed materials, fit, size, care and origin fields.
- `008_customer_product_reviews.sql` — one moderated review per customer/product.

The development branch has the relevant migrations applied. Re-check each migration against the target branch before applying; do not run them against production without an explicit production cutover plan.

## Payments and delivery

Set `PAYSTACK_SECRET_KEY` and `NEXT_PUBLIC_SITE_URL` in the server environment. Configure the Paystack webhook at:

```
https://YOUR_DOMAIN/api/paystack/webhook
```

The server initializes transactions, verifies payments directly with Paystack, checks the paid amount and currency against the stored order, validates webhook signatures and settles inventory idempotently. A stock conflict after successful payment is flagged for manual review rather than silently overselling.

Checkout requires an active Nigerian delivery zone. Configure state coverage and rates in Admin → Shipping before enabling orders. Coupon redemptions are counted only after a successful verified payment.

## Render deployment

The repository includes `render.yaml`. Create the Render Web Service from this repository and configure every secret in the Render dashboard. The health check is `/api/health` and expects a working database connection.

A production deployment is not considered ready until the database, Neon Auth, Cloudinary, admin credentials, shipping zones, Paystack and the public site URL are configured and a complete end-to-end order has been tested.

## Security and release requirements

- Rotate any credentials previously exposed in chat or logs.
- Keep all secret values in Render's environment settings, never in source control.
- Use a dedicated production Neon branch and separate production credentials.
- Configure custom SMTP and verify the Neon Auth production checklist before customer launch.
- Add Paystack live credentials only after successful test-mode checkout and webhook verification.
- Do not enable live sales until product identity, image, price and stock are confirmed item by item.

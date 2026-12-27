ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS identity_verified boolean NOT NULL DEFAULT false;

ALTER TABLE public.product_variants
  ADD COLUMN IF NOT EXISTS price_review_status text NOT NULL DEFAULT 'unverified',
  ADD COLUMN IF NOT EXISTS price_source_url text,
  ADD COLUMN IF NOT EXISTS price_checked_at timestamptz,
  ADD COLUMN IF NOT EXISTS price_notes text;

ALTER TABLE public.product_variants
  ADD CONSTRAINT product_variants_price_review_status_check
  CHECK (price_review_status = ANY (ARRAY['unverified','researching','verified','rejected']));

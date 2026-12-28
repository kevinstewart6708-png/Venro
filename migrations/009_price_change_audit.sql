-- VÉNRO migration 009: auditable product price and evidence changes
CREATE TABLE IF NOT EXISTS public.store_price_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  previous_price_minor bigint NOT NULL,
  new_price_minor bigint NOT NULL,
  previous_source_url text,
  new_source_url text,
  previous_review_status text,
  new_review_status text,
  changed_by text NOT NULL,
  reason text NOT NULL,
  changed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_price_audit_variant_changed_idx
  ON public.store_price_audit(variant_id, changed_at DESC);

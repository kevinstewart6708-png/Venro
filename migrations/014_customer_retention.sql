-- VÉNRO migration 014: account-synced saved products and size-specific restock alerts
CREATE TABLE IF NOT EXISTS public.customer_saved_products (
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (customer_id, product_id)
);
CREATE INDEX IF NOT EXISTS customer_saved_products_customer_created_idx
  ON public.customer_saved_products(customer_id, created_at DESC);
CREATE TABLE IF NOT EXISTS public.back_in_stock_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  variant_id uuid NOT NULL REFERENCES public.product_variants(id) ON DELETE CASCADE,
  customer_id uuid NULL REFERENCES public.customer_profiles(id) ON DELETE SET NULL,
  email text NOT NULL,
  unsubscribe_token text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed','cancelled')),
  attempt_count integer NOT NULL DEFAULT 0 CHECK (attempt_count >= 0),
  last_error text NULL,
  resend_email_id text NULL,
  consent_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz NULL,
  cancelled_at timestamptz NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (variant_id, email),
  CHECK (email = lower(email))
);
CREATE INDEX IF NOT EXISTS back_in_stock_alerts_variant_status_created_idx
  ON public.back_in_stock_alerts(variant_id, status, created_at);
CREATE INDEX IF NOT EXISTS back_in_stock_alerts_status_created_idx
  ON public.back_in_stock_alerts(status, created_at);

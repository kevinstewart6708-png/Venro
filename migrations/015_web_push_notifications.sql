-- VÉNRO migration 015: customer browser push subscriptions
CREATE TABLE IF NOT EXISTS public.customer_push_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  email text NOT NULL,
  endpoint text NOT NULL UNIQUE,
  p256dh text NOT NULL,
  auth text NOT NULL,
  expiration_time bigint NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (email = lower(email))
);
CREATE INDEX IF NOT EXISTS customer_push_subscriptions_customer_idx
  ON public.customer_push_subscriptions(customer_id);
CREATE INDEX IF NOT EXISTS customer_push_subscriptions_email_idx
  ON public.customer_push_subscriptions(lower(email));

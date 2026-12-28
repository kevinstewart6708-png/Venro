-- VÉNRO migration 010: customer loyalty and membership ledger
CREATE TABLE IF NOT EXISTS public.customer_loyalty_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL UNIQUE REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  points_balance integer NOT NULL DEFAULT 0 CHECK (points_balance >= 0),
  lifetime_points integer NOT NULL DEFAULT 0 CHECK (lifetime_points >= 0),
  tier text NOT NULL DEFAULT 'FOUNDATION' CHECK (tier IN ('FOUNDATION','MOTION','ICON')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.customer_loyalty_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES public.customer_profiles(id) ON DELETE CASCADE,
  order_id uuid REFERENCES public.store_orders(id) ON DELETE SET NULL,
  points integer NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('earned','redeemed','adjustment')),
  note text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS customer_loyalty_ledger_order_earned_uidx
  ON public.customer_loyalty_ledger(order_id)
  WHERE order_id IS NOT NULL AND event_type='earned';
CREATE INDEX IF NOT EXISTS customer_loyalty_ledger_customer_created_idx
  ON public.customer_loyalty_ledger(customer_id,created_at DESC);

CREATE TABLE IF NOT EXISTS public.store_refunds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.store_orders(id) ON DELETE RESTRICT,
  payment_id uuid NOT NULL REFERENCES public.order_payments(id) ON DELETE RESTRICT,
  provider_reference text NOT NULL UNIQUE,
  provider_refund_id bigint,
  amount_minor bigint NOT NULL CHECK (amount_minor > 0),
  currency char(3) NOT NULL DEFAULT 'NGN',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','processing','needs-attention','processed','failed','unknown')),
  customer_note text,
  merchant_note text,
  provider_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_refunds_order_created_idx ON public.store_refunds(order_id,created_at DESC);
CREATE INDEX IF NOT EXISTS store_refunds_status_idx ON public.store_refunds(status,created_at DESC);

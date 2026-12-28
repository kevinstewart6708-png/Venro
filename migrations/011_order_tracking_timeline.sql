-- VÉNRO migration 011: customer-visible fulfilment and shipment tracking
ALTER TABLE public.store_orders
  ADD COLUMN IF NOT EXISTS shipping_carrier text,
  ADD COLUMN IF NOT EXISTS tracking_number text,
  ADD COLUMN IF NOT EXISTS shipped_at timestamptz,
  ADD COLUMN IF NOT EXISTS delivered_at timestamptz;
CREATE TABLE IF NOT EXISTS public.store_order_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (event_type IN ('status','tracking','note')),
  status text,
  message text NOT NULL,
  customer_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS store_order_events_order_created_idx
  ON public.store_order_events(order_id,created_at ASC);
INSERT INTO public.store_order_events(order_id,event_type,status,message,customer_visible,created_at)
SELECT id,'status',status,
  CASE status WHEN 'pending' THEN 'Your order has been received.' WHEN 'confirmed' THEN 'Your payment has been confirmed and the order is being prepared.' WHEN 'processing' THEN 'Your order is being prepared.' WHEN 'shipped' THEN 'Your order has been shipped.' WHEN 'delivered' THEN 'Your order has been delivered.' ELSE 'Order status: '||status END,
  true,created_at
FROM public.store_orders
WHERE NOT EXISTS (SELECT 1 FROM public.store_order_events e WHERE e.order_id=store_orders.id);

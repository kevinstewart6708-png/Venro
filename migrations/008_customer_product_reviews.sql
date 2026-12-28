-- VÉNRO migration 008: one moderated review per customer and product
CREATE UNIQUE INDEX IF NOT EXISTS store_reviews_customer_product_uniq
  ON public.store_reviews(customer_id,product_id)
  WHERE customer_id IS NOT NULL;

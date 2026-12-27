UPDATE public.products
SET category_id = (SELECT id FROM public.store_categories WHERE slug='football-jerseys'),
    updated_at = now()
WHERE slug IN ('asset-061','asset-062');

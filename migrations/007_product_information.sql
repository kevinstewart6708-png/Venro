-- VÉNRO migration 007: verified product information for premium product pages
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS material_details text,
  ADD COLUMN IF NOT EXISTS fit_notes text,
  ADD COLUMN IF NOT EXISTS size_guide text,
  ADD COLUMN IF NOT EXISTS care_instructions text,
  ADD COLUMN IF NOT EXISTS origin_details text;

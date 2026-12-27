-- Product images are stored in Cloudinary; product_images holds their delivery URL and public ID.
CREATE INDEX IF NOT EXISTS product_images_primary_idx ON public.product_images(product_id,is_primary,sort_order);

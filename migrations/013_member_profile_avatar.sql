-- VÉNRO migration 013: member profile picture
ALTER TABLE public.customer_profiles
  ADD COLUMN IF NOT EXISTS avatar_url text;

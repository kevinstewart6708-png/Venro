CREATE UNIQUE INDEX IF NOT EXISTS customer_profiles_email_lower_uidx ON public.customer_profiles(lower(email));

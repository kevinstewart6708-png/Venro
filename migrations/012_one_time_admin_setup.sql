CREATE TABLE IF NOT EXISTS public.store_admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT store_admin_users_email_lower CHECK (email = lower(email))
);
CREATE INDEX IF NOT EXISTS store_admin_users_active_email_idx
  ON public.store_admin_users (email) WHERE is_active = true;

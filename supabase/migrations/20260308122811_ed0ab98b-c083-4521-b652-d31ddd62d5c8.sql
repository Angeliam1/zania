
-- Add missing staff columns
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS last_login TIMESTAMPTZ;

-- Create staff_roles table
CREATE TABLE IF NOT EXISTS public.staff_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  staff_id UUID NOT NULL REFERENCES public.staff(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES public.roles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (staff_id, role_id)
);
ALTER TABLE public.staff_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage staff roles" ON public.staff_roles FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

-- Add missing saved_addresses column
ALTER TABLE public.saved_addresses ADD COLUMN IF NOT EXISTS full_name TEXT;

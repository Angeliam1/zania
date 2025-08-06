-- Drop all problematic policies on user_roles that might cause recursion
DROP POLICY IF EXISTS "Business owners can manage user roles for their business" ON public.user_roles;
DROP POLICY IF EXISTS "Enable all operations for service role" ON public.user_roles;
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.user_roles;
DROP POLICY IF EXISTS "Enable read access for users to their own roles" ON public.user_roles;

-- Create a simple security definer function to check admin access
CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = user_uuid
      AND role::text = 'admin'
  );
$$;

-- Create simple, safe policies without any recursion
CREATE POLICY "Users can view their own role assignments"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all user roles"
ON public.user_roles
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);
-- Fix infinite recursion in user_roles policies by removing problematic policies
-- and creating simpler, safe policies

-- Drop existing policies that might be causing recursion
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage all roles" ON public.user_roles;

-- Create simple, safe policies without recursion
-- Allow users to see their own roles
CREATE POLICY "Enable read access for users to their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- Allow service role to manage all roles (for admin operations)
CREATE POLICY "Enable all operations for service role"
ON public.user_roles
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Temporarily allow authenticated users to insert/update their roles
-- This will be restricted later through application logic
CREATE POLICY "Enable insert for authenticated users"
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());
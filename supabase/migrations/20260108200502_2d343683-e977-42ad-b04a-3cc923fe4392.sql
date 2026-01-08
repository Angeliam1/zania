-- Step 1: Update has_role function to use user_roles table instead of profiles
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = _user_id
      AND r.role_name::text = _role
      AND ur.is_active = true
  )
$$;

-- Step 2: Update is_admin function to use user_roles table
CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = user_uuid
      AND r.role_name = 'admin'::app_role
      AND ur.is_active = true
  )
$$;

-- Step 3: Update is_current_user_admin function to use user_roles table
CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE ur.user_id = auth.uid()
      AND r.role_name = 'admin'::app_role
      AND ur.is_active = true
  )
$$;

-- Step 4: Fix products RLS - Remove overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can manage products" ON products;

-- Step 5: Create admin-only product management policy
CREATE POLICY "Only admins can manage all products"
ON products FOR ALL
USING (is_current_user_admin())
WITH CHECK (is_current_user_admin());

-- Step 6: Fix categories RLS - Remove overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can manage categories" ON categories;

-- Step 7: Create admin-only category management policy
CREATE POLICY "Only admins can manage categories"
ON categories FOR ALL
USING (is_current_user_admin())
WITH CHECK (is_current_user_admin());

-- Step 8: Fix product_images RLS - Remove overly permissive policies
DROP POLICY IF EXISTS "Authenticated users can insert product images" ON product_images;
DROP POLICY IF EXISTS "Authenticated users can update product images" ON product_images;
DROP POLICY IF EXISTS "Authenticated users can delete product images" ON product_images;

-- Step 9: Create admin-only product_images policies
CREATE POLICY "Only admins can insert product images"
ON product_images FOR INSERT
WITH CHECK (is_current_user_admin());

CREATE POLICY "Only admins can update product images"
ON product_images FOR UPDATE
USING (is_current_user_admin());

CREATE POLICY "Only admins can delete product images"
ON product_images FOR DELETE
USING (is_current_user_admin());

-- Step 10: Fix product_variants RLS - Remove overly permissive policy
DROP POLICY IF EXISTS "Authenticated users can manage variants" ON product_variants;

-- Step 11: Create admin-only product_variants policy
CREATE POLICY "Only admins can manage variants"
ON product_variants FOR ALL
USING (is_current_user_admin())
WITH CHECK (is_current_user_admin());
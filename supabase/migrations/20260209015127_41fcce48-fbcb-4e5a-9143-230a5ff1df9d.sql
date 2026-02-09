-- Fix product image uploads for non-admin business users by expanding RLS policies

-- Ensure RLS is enabled
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

-- Drop overly restrictive policies (if they exist)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_images' AND policyname='Only admins can insert product images') THEN
    DROP POLICY "Only admins can insert product images" ON public.product_images;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_images' AND policyname='Only admins can update product images') THEN
    DROP POLICY "Only admins can update product images" ON public.product_images;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='product_images' AND policyname='Only admins can delete product images') THEN
    DROP POLICY "Only admins can delete product images" ON public.product_images;
  END IF;
END $$;

-- Helper predicate: user can manage a product if they are admin OR belong to the product's business
-- (uses existing user_roles table)

CREATE POLICY "Admins or business users can insert product images"
ON public.product_images
FOR INSERT
TO public
WITH CHECK (
  public.is_current_user_admin()
  OR EXISTS (
    SELECT 1
    FROM public.products p
    WHERE p.id = product_images.product_id
      AND p.business_id IN (
        SELECT ur.business_id
        FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
          AND ur.is_active = true
      )
  )
);

CREATE POLICY "Admins or business users can update product images"
ON public.product_images
FOR UPDATE
TO public
USING (
  public.is_current_user_admin()
  OR EXISTS (
    SELECT 1
    FROM public.products p
    WHERE p.id = product_images.product_id
      AND p.business_id IN (
        SELECT ur.business_id
        FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
          AND ur.is_active = true
      )
  )
)
WITH CHECK (
  public.is_current_user_admin()
  OR EXISTS (
    SELECT 1
    FROM public.products p
    WHERE p.id = product_images.product_id
      AND p.business_id IN (
        SELECT ur.business_id
        FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
          AND ur.is_active = true
      )
  )
);

CREATE POLICY "Admins or business users can delete product images"
ON public.product_images
FOR DELETE
TO public
USING (
  public.is_current_user_admin()
  OR EXISTS (
    SELECT 1
    FROM public.products p
    WHERE p.id = product_images.product_id
      AND p.business_id IN (
        SELECT ur.business_id
        FROM public.user_roles ur
        WHERE ur.user_id = auth.uid()
          AND ur.is_active = true
      )
  )
);

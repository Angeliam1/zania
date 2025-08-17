-- Critical Security Fixes: RLS Policy Hardening

-- 1. Fix products table policies
DROP POLICY IF EXISTS "Authenticated users can manage products" ON public.products;
DROP POLICY IF EXISTS "Business users can manage products" ON public.products;

-- Add strict business-scoped policies for products
CREATE POLICY "Business users can view their products" 
ON public.products 
FOR SELECT 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
);

CREATE POLICY "Business users can manage their products" 
ON public.products 
FOR ALL 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
)
WITH CHECK (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
);

-- 2. Fix product_images table policies
DROP POLICY IF EXISTS "Authenticated users can insert product images" ON public.product_images;
DROP POLICY IF EXISTS "Authenticated users can update product images" ON public.product_images;
DROP POLICY IF EXISTS "Authenticated users can delete product images" ON public.product_images;

CREATE POLICY "Business users can manage product images for their products" 
ON public.product_images 
FOR ALL 
USING (
  product_id IN (
    SELECT p.id 
    FROM products p 
    JOIN user_roles ur ON p.business_id = ur.business_id 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
)
WITH CHECK (
  product_id IN (
    SELECT p.id 
    FROM products p 
    JOIN user_roles ur ON p.business_id = ur.business_id 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
);

-- 3. Fix categories table policies
DROP POLICY IF EXISTS "Authenticated users can manage categories" ON public.categories;

CREATE POLICY "Business users can manage their categories" 
ON public.categories 
FOR ALL 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
)
WITH CHECK (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
);

-- 4. Fix orders table policies - remove overly broad business staff policy
DROP POLICY IF EXISTS "Business staff can view orders for their business" ON public.orders;

-- 5. Enable RLS on tables that were missing it
ALTER TABLE public.customer_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_reviews_safe ENABLE ROW LEVEL SECURITY;

-- Add policies for customer_analytics
CREATE POLICY "Business managers can view customer analytics" 
ON public.customer_analytics 
FOR SELECT 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    JOIN roles r ON r.id = ur.role_id 
    WHERE ur.user_id = auth.uid() 
      AND ur.is_active = true 
      AND r.role_name IN ('owner', 'manager')
  ) OR is_current_user_admin()
);

-- Add policies for product_reviews
CREATE POLICY "Public can view product reviews" 
ON public.product_reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Business users can manage reviews for their products" 
ON public.product_reviews 
FOR ALL 
USING (
  product_id IN (
    SELECT p.id 
    FROM products p 
    JOIN user_roles ur ON p.business_id = ur.business_id 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
)
WITH CHECK (
  product_id IN (
    SELECT p.id 
    FROM products p 
    JOIN user_roles ur ON p.business_id = ur.business_id 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
);

-- Add policies for public tables (read-only)
CREATE POLICY "Public read access" ON public.public_products FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.public_reviews FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.public_reviews_safe FOR SELECT USING (true);

-- 6. Add storage policies for secure file access
INSERT INTO storage.objects (bucket_id, name, owner, metadata) 
SELECT 'product-images', 'dummy', auth.uid(), '{}' 
WHERE NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'product-images' LIMIT 1);

DELETE FROM storage.objects WHERE name = 'dummy';

-- Storage policies for product-images bucket
CREATE POLICY "Business users can upload product images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'product-images' AND 
  auth.role() = 'authenticated' AND
  (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() AND ur.is_active = true
    ) OR is_current_user_admin()
  )
);

CREATE POLICY "Business users can update their product images" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'product-images' AND 
  (
    owner = auth.uid() OR 
    is_current_user_admin()
  )
);

CREATE POLICY "Business users can delete their product images" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'product-images' AND 
  (
    owner = auth.uid() OR 
    is_current_user_admin()
  )
);

-- Storage policies for category-images bucket
CREATE POLICY "Business users can upload category images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'category-images' AND 
  auth.role() = 'authenticated' AND
  (
    EXISTS (
      SELECT 1 FROM user_roles ur 
      WHERE ur.user_id = auth.uid() AND ur.is_active = true
    ) OR is_current_user_admin()
  )
);

CREATE POLICY "Business users can update their category images" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'category-images' AND 
  (
    owner = auth.uid() OR 
    is_current_user_admin()
  )
);

CREATE POLICY "Business users can delete their category images" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'category-images' AND 
  (
    owner = auth.uid() OR 
    is_current_user_admin()
  )
);
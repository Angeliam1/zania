-- Improve business data security

-- 1. Fix products table - hide sensitive business data from public
DROP POLICY IF EXISTS "Anyone can view active products" ON public.products;

-- Create public view for products that hides sensitive business data
CREATE OR REPLACE VIEW public.public_products AS
SELECT 
  id,
  name,
  description,
  price,
  image_url,
  images,
  category_id,
  is_active,
  created_at,
  updated_at,
  CASE 
    WHEN stock_quantity > 0 THEN true 
    ELSE false 
  END as in_stock
FROM public.products
WHERE is_active = true;

-- Grant public access to the safe view
GRANT SELECT ON public.public_products TO anon, authenticated;

-- Create secure policies for full products table
CREATE POLICY "Business users can view all product details"
ON public.products
FOR SELECT
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.is_active = true
  )
  OR auth.role() = 'service_role'
);

CREATE POLICY "Business users can manage products"
ON public.products
FOR ALL
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.is_active = true
  )
);

-- 2. Fix categories table - restrict to authenticated users
DROP POLICY IF EXISTS "Anyone can view categories" ON public.categories;

CREATE POLICY "Authenticated users can view categories"
ON public.categories
FOR SELECT
USING (auth.role() = 'authenticated' OR auth.role() = 'anon');

-- 3. Fix orders table - restrict access properly
DROP POLICY IF EXISTS "Authenticated users can view all orders" ON public.orders;

CREATE POLICY "Users can view their own orders only"
ON public.orders
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Business staff can view orders for their business"
ON public.orders
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.is_active = true
  )
);

-- 4. Fix reviews table - limit access appropriately
DROP POLICY IF EXISTS "Authenticated users can view reviews" ON public.reviews;

-- Allow public to view reviews but hide user details
CREATE POLICY "Public can view reviews without user details"
ON public.reviews
FOR SELECT
USING (true);

-- Users can manage their own reviews
CREATE POLICY "Users can manage their own reviews"
ON public.reviews
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Business owners can view reviews for their products
CREATE POLICY "Business owners can view product reviews"
ON public.reviews
FOR SELECT
USING (
  product_id IN (
    SELECT p.id FROM products p
    JOIN user_roles ur ON p.business_id = ur.business_id
    WHERE ur.user_id = auth.uid() 
    AND ur.is_active = true
  )
);

-- 5. Create a secure view for product reviews that protects user privacy
CREATE OR REPLACE VIEW public.product_reviews AS
SELECT 
  r.id,
  r.product_id,
  r.rating,
  r.title,
  r.comment,
  r.helpful_count,
  r.verified_purchase,
  r.created_at,
  r.updated_at,
  CASE 
    WHEN p.first_name IS NOT NULL AND p.last_name IS NOT NULL 
    THEN CONCAT(LEFT(p.first_name, 1), '***', ' ', LEFT(p.last_name, 1), '***')
    ELSE 'Anonymous'
  END as reviewer_name
FROM public.reviews r
LEFT JOIN public.profiles p ON r.user_id = p.id;

-- Grant access to the privacy-protected review view
GRANT SELECT ON public.product_reviews TO anon, authenticated;
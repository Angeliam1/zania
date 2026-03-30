
-- 1. Storage RLS: Allow authenticated users to upload to product-images bucket
CREATE POLICY "Authenticated users can upload product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images');

-- 2. Storage RLS: Allow authenticated users to update their uploads
CREATE POLICY "Authenticated users can update product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'product-images');

-- 3. Storage RLS: Allow public read of product images
CREATE POLICY "Public can read product images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'product-images');

-- 4. Allow vendors to insert product_images records
CREATE POLICY "Vendors can insert product images"
ON public.product_images
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM products p
    JOIN vendors v ON v.id = p.vendor_id
    WHERE p.id = product_images.product_id
    AND v.user_id = auth.uid()
    AND v.status = 'active'
  )
);

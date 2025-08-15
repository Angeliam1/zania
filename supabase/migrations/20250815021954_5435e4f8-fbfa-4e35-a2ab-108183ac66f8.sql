-- Fix RLS policies to allow public access to products for the storefront
-- This allows anonymous users (customers) to view products

-- Update products table to allow public read access
DROP POLICY IF EXISTS "Public read access for products" ON products;
CREATE POLICY "Public read access for products" 
ON products 
FOR SELECT 
TO public
USING (is_active = true);

-- Update categories table to allow public read access  
DROP POLICY IF EXISTS "Public read access for categories" ON categories;
CREATE POLICY "Public read access for categories" 
ON categories 
FOR SELECT 
TO public
USING (true);

-- Ensure product_images already has public read access (it should from the schema)
-- But let's make sure it's explicit
DROP POLICY IF EXISTS "Public read access for product images" ON product_images;
CREATE POLICY "Public read access for product images" 
ON product_images 
FOR SELECT 
TO public
USING (true);
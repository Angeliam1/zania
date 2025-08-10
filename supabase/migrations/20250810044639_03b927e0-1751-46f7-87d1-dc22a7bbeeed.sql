-- Remove all existing products from the database
DELETE FROM products WHERE id IS NOT NULL;

-- Remove all product images associated with those products
DELETE FROM product_images WHERE id IS NOT NULL;

-- Reset any auto-increment sequences if needed
-- This ensures a clean slate for your new products
-- Drop the existing public_products view
DROP VIEW IF EXISTS public_products;

-- Create a new public_products view that includes product images
CREATE VIEW public_products AS 
SELECT 
    p.id,
    p.name,
    p.description,
    p.price,
    p.category_id,
    p.is_active,
    p.created_at,
    p.updated_at,
    p.stock_quantity > 0 as in_stock,
    COALESCE(
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = true LIMIT 1),
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.display_order LIMIT 1),
        p.image_url,
        '/placeholder.svg'
    ) as image_url,
    COALESCE(
        (SELECT json_agg(pi.image_url ORDER BY pi.display_order) FROM product_images pi WHERE pi.product_id = p.id),
        '[]'::json
    ) as images
FROM products p
WHERE p.is_active = true;
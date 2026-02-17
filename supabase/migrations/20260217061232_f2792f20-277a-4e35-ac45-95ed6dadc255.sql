
-- Fix SECURITY DEFINER views by recreating them with security_invoker=on

-- 1. public_reviews_safe
DROP VIEW IF EXISTS public.public_reviews_safe;
CREATE VIEW public.public_reviews_safe
WITH (security_invoker=on) AS
SELECT id, product_id, rating, title, comment, verified_purchase, helpful_count, created_at, updated_at
FROM reviews;

-- 2. public_reviews
DROP VIEW IF EXISTS public.public_reviews;
CREATE VIEW public.public_reviews
WITH (security_invoker=on) AS
SELECT id, product_id, rating, title, comment, helpful_count, verified_purchase, created_at, updated_at,
  'Anonymous'::text AS reviewer_name
FROM reviews;

-- 3. product_reviews
DROP VIEW IF EXISTS public.product_reviews;
CREATE VIEW public.product_reviews
WITH (security_invoker=on) AS
SELECT r.id, r.product_id, r.rating, r.title, r.comment, r.helpful_count, r.verified_purchase, r.created_at, r.updated_at,
  CASE
    WHEN ((p.first_name IS NOT NULL) AND (p.last_name IS NOT NULL)) THEN concat(left(p.first_name, 1), '***', ' ', left(p.last_name, 1), '***')
    ELSE 'Anonymous'::text
  END AS reviewer_name
FROM reviews r
LEFT JOIN profiles p ON (r.user_id = p.id);

-- 4. customer_analytics
DROP VIEW IF EXISTS public.customer_analytics CASCADE;
CREATE VIEW public.customer_analytics
WITH (security_invoker=on) AS
SELECT c.id, c.company_name, c.contact_person, c.email, c.phone, c.address, c.tax_id,
  c.credit_limit, c.current_balance, c.tier, c.loyalty_points, c.created_at, c.updated_at, c.business_id,
  count(o.id) AS total_orders,
  COALESCE(sum(o.total_amount), 0::numeric) AS total_spent,
  max(o.created_at) AS last_order_date,
  CASE
    WHEN count(o.id) = 0 THEN 'New'::text
    WHEN count(o.id) >= 1 AND count(o.id) <= 3 THEN 'Regular'::text
    WHEN count(o.id) >= 4 AND count(o.id) <= 10 THEN 'Loyal'::text
    ELSE 'VIP'::text
  END AS customer_status
FROM customers c
LEFT JOIN orders o ON (c.email = (o.shipping_info ->> 'email'::text))
GROUP BY c.id;

-- 5. public_products
DROP VIEW IF EXISTS public.public_products;
CREATE VIEW public.public_products
WITH (security_invoker=on) AS
SELECT p.id, p.name, p.description, p.price, p.category_id, p.is_active, p.created_at, p.updated_at,
  (p.stock_quantity > 0) AS in_stock,
  COALESCE(
    (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id AND pi.is_primary = true LIMIT 1),
    (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.display_order LIMIT 1),
    p.image_url,
    '/placeholder.svg'::text
  ) AS image_url,
  COALESCE(
    (SELECT json_agg(pi.image_url ORDER BY pi.display_order) FROM product_images pi WHERE pi.product_id = p.id),
    '[]'::json
  ) AS images
FROM products p
WHERE p.is_active = true;

-- 6. public_products_with_variants
DROP VIEW IF EXISTS public.public_products_with_variants;
CREATE VIEW public.public_products_with_variants
WITH (security_invoker=on) AS
SELECT p.id, p.name, p.description, p.category_id, p.is_active, p.created_at, p.updated_at,
  p.image_url, p.images,
  ((p.stock_quantity > 0) OR EXISTS (SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.stock_quantity > 0)) AS in_stock,
  COALESCE((SELECT min(pv.price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true), p.price) AS min_price,
  COALESCE((SELECT max(pv.price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true), p.price) AS max_price,
  (SELECT json_agg(json_build_object('id', pv.id, 'sku', pv.sku, 'price', pv.price, 'stock_quantity', pv.stock_quantity, 'attributes', pv.attributes, 'is_default', pv.is_default))
   FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true) AS variants
FROM products p
WHERE p.is_active = true;

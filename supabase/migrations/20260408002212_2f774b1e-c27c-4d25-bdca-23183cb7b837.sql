
-- Drop legacy views that depend on removed columns
DROP VIEW IF EXISTS public.public_products CASCADE;
DROP VIEW IF EXISTS public.security_audit_logs CASCADE;
DROP VIEW IF EXISTS public.customer_analytics CASCADE;

-- Remove redundant columns
ALTER TABLE public.products DROP COLUMN IF EXISTS in_stock;
ALTER TABLE public.products DROP COLUMN IF EXISTS category;
ALTER TABLE public.products DROP COLUMN IF EXISTS image;

-- Add missing indexes (skip if exist)
CREATE INDEX IF NOT EXISTS idx_product_images_product_id ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON public.products(is_active);

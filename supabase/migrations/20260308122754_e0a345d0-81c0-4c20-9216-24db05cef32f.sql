
-- Add missing columns to wishlist
ALTER TABLE public.wishlist ADD COLUMN IF NOT EXISTS notify_back_in_stock BOOLEAN DEFAULT false;
ALTER TABLE public.wishlist ADD COLUMN IF NOT EXISTS notify_price_drop BOOLEAN DEFAULT false;

-- Add missing columns to reviews
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS helpful_count INTEGER DEFAULT 0;

-- Add is_active to products (used in queries)
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;

-- Add missing columns to product_variants
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS price NUMERIC DEFAULT 0;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS cost NUMERIC DEFAULT 0;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS attributes JSONB DEFAULT '{}'::jsonb;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS is_default BOOLEAN DEFAULT false;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE public.product_variants ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- Add alt_text to product_images
ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS alt_text TEXT;

-- Create wishlist_notifications table
CREATE TABLE public.wishlist_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL DEFAULT 'price_drop',
  original_price NUMERIC,
  new_price NUMERIC,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.wishlist_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own wishlist notifications" ON public.wishlist_notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own wishlist notifications" ON public.wishlist_notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own wishlist notifications" ON public.wishlist_notifications FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "System can create wishlist notifications" ON public.wishlist_notifications FOR INSERT WITH CHECK (true);

-- Create public_products view
CREATE OR REPLACE VIEW public.public_products WITH (security_invoker = on) AS
SELECT p.*, 
  COALESCE(
    (SELECT json_agg(json_build_object('id', pi.id, 'image_url', pi.image_url, 'display_order', pi.display_order))
     FROM product_images pi WHERE pi.product_id = p.id),
    '[]'::json
  ) as images
FROM public.products p
WHERE p.is_active = true;

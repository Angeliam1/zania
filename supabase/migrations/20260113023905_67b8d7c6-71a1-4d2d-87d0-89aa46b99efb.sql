-- Create wishlist_notifications table to track price/stock snapshots
CREATE TABLE public.wishlist_notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  notification_type TEXT NOT NULL CHECK (notification_type IN ('price_drop', 'back_in_stock')),
  original_price NUMERIC,
  new_price NUMERIC,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT unique_unread_notification UNIQUE (user_id, product_id, notification_type, is_read)
);

-- Enable RLS
ALTER TABLE public.wishlist_notifications ENABLE ROW LEVEL SECURITY;

-- Users can view their own notifications
CREATE POLICY "Users can view their wishlist notifications"
ON public.wishlist_notifications
FOR SELECT
USING (auth.uid() = user_id);

-- System can create notifications (via trigger or edge function)
CREATE POLICY "Service role can insert notifications"
ON public.wishlist_notifications
FOR INSERT
WITH CHECK (true);

-- Users can update their own notifications (mark as read)
CREATE POLICY "Users can update their wishlist notifications"
ON public.wishlist_notifications
FOR UPDATE
USING (auth.uid() = user_id);

-- Users can delete their own notifications
CREATE POLICY "Users can delete their wishlist notifications"
ON public.wishlist_notifications
FOR DELETE
USING (auth.uid() = user_id);

-- Add price_at_add column to wishlist to track original price when added
ALTER TABLE public.wishlist ADD COLUMN IF NOT EXISTS price_at_add NUMERIC;
ALTER TABLE public.wishlist ADD COLUMN IF NOT EXISTS notify_price_drop BOOLEAN DEFAULT true;
ALTER TABLE public.wishlist ADD COLUMN IF NOT EXISTS notify_back_in_stock BOOLEAN DEFAULT true;

-- Function to check wishlist items and create notifications
CREATE OR REPLACE FUNCTION public.check_wishlist_notifications()
RETURNS TRIGGER AS $$
DECLARE
  wishlist_record RECORD;
BEGIN
  -- Check for price drops
  IF NEW.price < OLD.price THEN
    FOR wishlist_record IN 
      SELECT w.user_id, w.price_at_add
      FROM wishlist w
      WHERE w.product_id = NEW.id 
        AND w.notify_price_drop = true
        AND (w.price_at_add IS NULL OR NEW.price < w.price_at_add)
    LOOP
      -- Insert notification, ignore if already exists unread
      INSERT INTO public.wishlist_notifications (user_id, product_id, notification_type, original_price, new_price)
      VALUES (wishlist_record.user_id, NEW.id, 'price_drop', COALESCE(wishlist_record.price_at_add, OLD.price), NEW.price)
      ON CONFLICT (user_id, product_id, notification_type, is_read) 
      WHERE is_read = false
      DO UPDATE SET new_price = EXCLUDED.new_price, created_at = now();
    END LOOP;
  END IF;

  -- Check for back in stock (was 0, now > 0)
  IF OLD.stock_quantity = 0 AND NEW.stock_quantity > 0 THEN
    FOR wishlist_record IN 
      SELECT w.user_id
      FROM wishlist w
      WHERE w.product_id = NEW.id 
        AND w.notify_back_in_stock = true
    LOOP
      -- Insert notification, ignore if already exists unread
      INSERT INTO public.wishlist_notifications (user_id, product_id, notification_type)
      VALUES (wishlist_record.user_id, NEW.id, 'back_in_stock')
      ON CONFLICT (user_id, product_id, notification_type, is_read) 
      WHERE is_read = false
      DO NOTHING;
    END LOOP;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger on products table
DROP TRIGGER IF EXISTS on_product_update_check_wishlist ON public.products;
CREATE TRIGGER on_product_update_check_wishlist
  AFTER UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.check_wishlist_notifications();

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_wishlist_notifications_user ON public.wishlist_notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_wishlist_product ON public.wishlist(product_id);
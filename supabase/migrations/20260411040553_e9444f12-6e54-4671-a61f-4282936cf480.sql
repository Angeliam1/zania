
-- Create product_reviews table
CREATE TABLE public.product_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_id uuid NOT NULL REFERENCES public.orders(id),
  rating integer NOT NULL,
  comment text,
  verified_purchase boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT rating_range CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT unique_user_product_order UNIQUE (user_id, product_id, order_id)
);

-- Indexes
CREATE INDEX idx_product_reviews_product ON public.product_reviews(product_id);
CREATE INDEX idx_product_reviews_user ON public.product_reviews(user_id);

-- RLS
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Everyone can read product reviews"
  ON public.product_reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create own reviews"
  ON public.product_reviews FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reviews"
  ON public.product_reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own reviews"
  ON public.product_reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins full access product_reviews"
  ON public.product_reviews FOR ALL
  TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- Trigger: auto-set verified_purchase on insert
CREATE OR REPLACE FUNCTION public.verify_product_review()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = public
AS $$
BEGIN
  -- Check if the user's order contains this product and is confirmed/delivered
  SELECT EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN public.order_items oi ON oi.order_id = o.id
    WHERE o.id = NEW.order_id
      AND o.user_id = NEW.user_id
      AND oi.product_id = NEW.product_id
      AND o.status IN ('confirmed', 'delivered', 'shipped', 'processing')
  ) INTO NEW.verified_purchase;

  -- If not a verified purchase, reject
  IF NOT NEW.verified_purchase THEN
    RAISE EXCEPTION 'You can only review products you have purchased (order must be confirmed/delivered)';
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_verify_product_review
  BEFORE INSERT ON public.product_reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.verify_product_review();

-- Aggregation view
CREATE OR REPLACE VIEW public.product_rating_stats
WITH (security_invoker = on) AS
  SELECT
    product_id,
    ROUND(AVG(rating)::numeric, 1) AS avg_rating,
    COUNT(*) AS review_count
  FROM public.product_reviews
  GROUP BY product_id;

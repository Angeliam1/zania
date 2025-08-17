-- Critical Security Fixes: RLS Policy Hardening (Fixed)

-- 1. Enable RLS on actual tables that were missing it (excluding views)
ALTER TABLE public.product_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.public_reviews_safe ENABLE ROW LEVEL SECURITY;

-- Add policies for product_reviews
CREATE POLICY "Public can view product reviews" 
ON public.product_reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Business users can manage reviews for their products" 
ON public.product_reviews 
FOR ALL 
USING (
  product_id IN (
    SELECT p.id 
    FROM products p 
    JOIN user_roles ur ON p.business_id = ur.business_id 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
)
WITH CHECK (
  product_id IN (
    SELECT p.id 
    FROM products p 
    JOIN user_roles ur ON p.business_id = ur.business_id 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  ) OR is_current_user_admin()
);

-- Add policies for public tables (read-only)
CREATE POLICY "Public read access" ON public.public_products FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.public_reviews FOR SELECT USING (true);
CREATE POLICY "Public read access" ON public.public_reviews_safe FOR SELECT USING (true);

-- Restrict audit log insertions to authenticated users only
DROP POLICY IF EXISTS "System can insert audit logs" ON public.security_audit_logs;
CREATE POLICY "Authenticated users can insert audit logs" 
ON public.security_audit_logs 
FOR INSERT 
WITH CHECK (auth.role() = 'authenticated');

-- Add function to validate order status transitions
CREATE OR REPLACE FUNCTION public.validate_order_status_transition(
  old_status text,
  new_status text
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Define valid status transitions
  CASE old_status
    WHEN 'pending' THEN
      RETURN new_status IN ('confirmed', 'cancelled');
    WHEN 'confirmed' THEN
      RETURN new_status IN ('processing', 'cancelled');
    WHEN 'processing' THEN
      RETURN new_status IN ('shipped', 'cancelled');
    WHEN 'shipped' THEN
      RETURN new_status IN ('out_for_delivery');
    WHEN 'out_for_delivery' THEN
      RETURN new_status IN ('delivered');
    WHEN 'delivered' THEN
      RETURN false; -- Final state
    WHEN 'cancelled' THEN
      RETURN false; -- Final state
    ELSE
      RETURN false;
  END CASE;
END;
$$;
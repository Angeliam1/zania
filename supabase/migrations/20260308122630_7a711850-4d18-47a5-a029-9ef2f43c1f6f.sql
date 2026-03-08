
-- Add missing columns
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS is_flash_sale BOOLEAN DEFAULT false;
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS image_url TEXT;

ALTER TABLE public.product_images ADD COLUMN IF NOT EXISTS image_path TEXT;

ALTER TABLE public.chat_conversations ADD COLUMN IF NOT EXISTS last_message_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE public.chat_messages ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT false;

ALTER TABLE public.customer_transactions ADD COLUMN IF NOT EXISTS transaction_type TEXT DEFAULT 'purchase';
ALTER TABLE public.customer_transactions ADD COLUMN IF NOT EXISTS reference_id TEXT;
ALTER TABLE public.customer_transactions ADD COLUMN IF NOT EXISTS balance_after NUMERIC DEFAULT 0;

ALTER TABLE public.flash_sales ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE public.flash_sales ADD COLUMN IF NOT EXISTS end_time TIMESTAMPTZ;

ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS first_name TEXT;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS last_name TEXT;

-- Create delivery_confirmations table
CREATE TABLE public.delivery_confirmations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  confirmed_by UUID REFERENCES auth.users(id),
  confirmation_code TEXT,
  signature_url TEXT,
  photo_url TEXT,
  notes TEXT,
  confirmed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.delivery_confirmations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own delivery confirmations" ON public.delivery_confirmations FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.orders WHERE orders.id = delivery_confirmations.order_id AND orders.user_id = auth.uid())
);
CREATE POLICY "Admins can manage delivery confirmations" ON public.delivery_confirmations FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

-- Create security_audit_logs as a view on audit_logs
CREATE OR REPLACE VIEW public.security_audit_logs WITH (security_invoker = on) AS
SELECT * FROM public.audit_logs;

-- Create RPC functions
CREATE OR REPLACE FUNCTION public.check_rate_limit(p_user_id UUID, p_action TEXT, p_max_attempts INTEGER DEFAULT 5, p_window_minutes INTEGER DEFAULT 15)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN true; -- Simplified; implement rate limiting logic as needed
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_update_user_role(p_user_id UUID, p_role_name TEXT, p_action TEXT DEFAULT 'add')
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role_id UUID;
BEGIN
  IF NOT public.is_admin(auth.uid()) THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;
  
  SELECT id INTO v_role_id FROM public.roles WHERE role_name = p_role_name;
  IF v_role_id IS NULL THEN
    RAISE EXCEPTION 'Role not found';
  END IF;
  
  IF p_action = 'add' THEN
    INSERT INTO public.user_roles (user_id, role_id, is_active) VALUES (p_user_id, v_role_id, true)
    ON CONFLICT (user_id, role_id) DO UPDATE SET is_active = true;
  ELSIF p_action = 'remove' THEN
    UPDATE public.user_roles SET is_active = false WHERE user_id = p_user_id AND role_id = v_role_id;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.validate_coupon(p_code TEXT, p_order_amount NUMERIC DEFAULT 0)
RETURNS TABLE(valid BOOLEAN, discount_type TEXT, discount_value NUMERIC, message TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_coupon RECORD;
BEGIN
  SELECT * INTO v_coupon FROM public.coupons WHERE code = UPPER(p_code) AND is_active = true;
  
  IF NOT FOUND THEN
    RETURN QUERY SELECT false, ''::TEXT, 0::NUMERIC, 'Invalid coupon code'::TEXT;
    RETURN;
  END IF;
  
  IF v_coupon.expires_at IS NOT NULL AND v_coupon.expires_at < now() THEN
    RETURN QUERY SELECT false, ''::TEXT, 0::NUMERIC, 'Coupon has expired'::TEXT;
    RETURN;
  END IF;
  
  IF v_coupon.max_uses IS NOT NULL AND v_coupon.current_uses >= v_coupon.max_uses THEN
    RETURN QUERY SELECT false, ''::TEXT, 0::NUMERIC, 'Coupon usage limit reached'::TEXT;
    RETURN;
  END IF;
  
  IF p_order_amount < v_coupon.min_order_amount THEN
    RETURN QUERY SELECT false, ''::TEXT, 0::NUMERIC, ('Minimum order amount is ' || v_coupon.min_order_amount)::TEXT;
    RETURN;
  END IF;
  
  RETURN QUERY SELECT true, v_coupon.discount_type, v_coupon.discount_value, 'Coupon applied successfully'::TEXT;
END;
$$;

CREATE OR REPLACE FUNCTION public.log_audit_event(
  p_action TEXT,
  p_entity_type TEXT,
  p_entity_id TEXT DEFAULT NULL,
  p_old_values JSONB DEFAULT NULL,
  p_new_values JSONB DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
  VALUES (auth.uid(), p_action, p_entity_type, p_entity_id, p_old_values, p_new_values)
  RETURNING id INTO v_id;
  
  RETURN v_id;
END;
$$;

-- Phase 1: Critical RLS Fixes

-- 1. Fix orders table - Remove overly broad business staff policy
DROP POLICY IF EXISTS "Business staff can view orders for their business" ON public.orders;

-- 2. Enable RLS on customer_analytics and add proper policies
ALTER TABLE public.customer_analytics ENABLE ROW LEVEL SECURITY;

-- Add policy for business owners/managers to view customer analytics
CREATE POLICY "Business owners and managers can view customer analytics" 
ON public.customer_analytics 
FOR SELECT 
USING (business_id IN (
  SELECT ur.business_id
  FROM user_roles ur
  JOIN roles r ON ur.role_id = r.id
  WHERE ur.user_id = auth.uid() 
    AND r.role_name IN ('owner', 'manager')
    AND ur.is_active = true
));

-- 3. Fix chat conversation privacy - Remove guest conversation visibility
DROP POLICY IF EXISTS "Users can view their own conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Users can view messages in their conversations" ON public.chat_messages;

-- Create restricted chat conversation policy (no guest access)
CREATE POLICY "Users can view their own conversations only" 
ON public.chat_conversations 
FOR SELECT 
USING (auth.uid() = user_id AND user_id IS NOT NULL);

-- Create restricted chat messages policy (no guest access)
CREATE POLICY "Users can view messages in their conversations only" 
ON public.chat_messages 
FOR SELECT 
USING (conversation_id IN (
  SELECT id FROM chat_conversations 
  WHERE user_id = auth.uid() AND user_id IS NOT NULL
));

-- 4. Fix database function security - Update search_path and add proper attributes
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = _user_id
      AND role::text = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = user_uuid
      AND role::text = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_current_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role::text = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.get_user_businesses(user_uuid uuid)
RETURNS TABLE(business_id uuid, business_name text, role_name app_role, is_owner boolean)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT 
    b.id as business_id,
    b.business_name,
    r.role_name,
    (r.role_name = 'owner') as is_owner
  FROM public.user_roles ur
  JOIN public.businesses b ON ur.business_id = b.id
  JOIN public.roles r ON ur.role_id = r.id
  WHERE ur.user_id = user_uuid 
    AND ur.is_active = true
  ORDER BY is_owner DESC, b.business_name;
$$;

CREATE OR REPLACE FUNCTION public.check_rate_limit(action_name text, max_attempts integer DEFAULT 5, window_minutes integer DEFAULT 60)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  current_count integer;
BEGIN
  -- Clean up old entries
  DELETE FROM public.rate_limits 
  WHERE window_start < now() - (window_minutes || ' minutes')::interval;
  
  -- Get current count for this action
  SELECT COALESCE(SUM(count), 0) INTO current_count
  FROM public.rate_limits
  WHERE user_id = auth.uid() 
    AND action = action_name
    AND window_start > now() - (window_minutes || ' minutes')::interval;
  
  -- Check if limit exceeded
  IF current_count >= max_attempts THEN
    RETURN false;
  END IF;
  
  -- Record this attempt
  INSERT INTO public.rate_limits (user_id, action)
  VALUES (auth.uid(), action_name)
  ON CONFLICT DO NOTHING;
  
  RETURN true;
END;
$$;

-- 5. Fix public reviews exposure - ensure only safe data is exposed
-- Revoke public access to detailed review tables
REVOKE SELECT ON public.reviews FROM anon;
REVOKE SELECT ON public.product_reviews FROM anon;

-- Ensure public can only access the safe review view
GRANT SELECT ON public.public_reviews_safe TO anon;
GRANT SELECT ON public.public_reviews_safe TO authenticated;
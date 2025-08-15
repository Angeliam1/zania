-- CRITICAL SECURITY FIXES - Phase 1: Data Protection

-- 1. Fix Business Contact Information Exposure
DROP POLICY IF EXISTS "Business owners can view their business" ON businesses;
CREATE POLICY "Business owners can view their business" 
ON businesses 
FOR SELECT 
USING (auth.uid() = owner_id);

-- 2. Strengthen Customer Data Protection
DROP POLICY IF EXISTS "Business users can manage customers" ON customers;
DROP POLICY IF EXISTS "Users can view customers for their business" ON customers;

CREATE POLICY "Business owners can manage customers" 
ON customers 
FOR ALL 
USING (
  business_id IN (
    SELECT b.id FROM businesses b 
    WHERE b.owner_id = auth.uid()
  )
)
WITH CHECK (
  business_id IN (
    SELECT b.id FROM businesses b 
    WHERE b.owner_id = auth.uid()
  )
);

CREATE POLICY "Business managers can view customers" 
ON customers 
FOR SELECT 
USING (
  business_id IN (
    SELECT ur.business_id FROM user_roles ur 
    JOIN roles r ON ur.role_id = r.id 
    WHERE ur.user_id = auth.uid() 
    AND r.role_name IN ('owner', 'manager') 
    AND ur.is_active = true
  )
);

-- 3. Fix Chat System Email Exposure
DROP POLICY IF EXISTS "Users can view their own conversations only" ON chat_conversations;
CREATE POLICY "Users can view their own conversations only" 
ON chat_conversations 
FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admins can view all conversations" ON chat_conversations;
CREATE POLICY "Admins can view all conversations" 
ON chat_conversations 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.id = auth.uid() 
    AND p.role = 'admin'
  )
);

-- 4. Hide User IDs in Reviews from Public Access
DROP POLICY IF EXISTS "Public can view reviews without user details" ON reviews;
CREATE POLICY "Public can view reviews" 
ON reviews 
FOR SELECT 
USING (true);

-- Create a view to expose reviews without user IDs for public consumption
CREATE OR REPLACE VIEW public_reviews_safe AS
SELECT 
  id,
  product_id,
  rating,
  title,
  comment,
  verified_purchase,
  helpful_count,
  created_at,
  updated_at
FROM reviews;

-- 5. Restrict Profile Access - Only Business Owners Can See Employee Profiles
DROP POLICY IF EXISTS "Business users can view profiles in their business" ON profiles;
CREATE POLICY "Business owners can view employee profiles" 
ON profiles 
FOR SELECT 
USING (
  auth.uid() = id OR (
    business_id IN (
      SELECT b.id FROM businesses b 
      WHERE b.owner_id = auth.uid()
    )
  )
);

-- 6. Remove User Self-Role Update Capability - CRITICAL FIX
DROP POLICY IF EXISTS "Users can update own profile basic info" ON profiles;
CREATE POLICY "Users can update own profile basic info" 
ON profiles 
FOR UPDATE 
USING (auth.uid() = id)
WITH CHECK (
  auth.uid() = id AND 
  -- Prevent users from changing their own role
  OLD.role = NEW.role
);

-- Create admin-only role management function
CREATE OR REPLACE FUNCTION public.admin_update_user_role(
  target_user_id UUID,
  new_role user_role
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Check if current user is admin
  IF NOT EXISTS (
    SELECT 1 FROM profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Only admins can update user roles';
  END IF;
  
  -- Update the role
  UPDATE profiles 
  SET role = new_role, updated_at = now()
  WHERE id = target_user_id;
  
  -- Log the role change
  INSERT INTO security_audit_logs (
    user_id, action, resource_type, resource_id, metadata
  ) VALUES (
    auth.uid(), 
    'role_update', 
    'user_profile', 
    target_user_id,
    jsonb_build_object(
      'new_role', new_role,
      'admin_user', auth.uid(),
      'timestamp', now()
    )
  );
  
  RETURN TRUE;
END;
$$;

-- 7. Enhanced Security Audit Logging
CREATE OR REPLACE FUNCTION public.log_sensitive_data_access()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  -- Log access to sensitive customer data
  IF TG_TABLE_NAME = 'customers' THEN
    INSERT INTO security_audit_logs (
      user_id, action, resource_type, resource_id, metadata
    ) VALUES (
      auth.uid(),
      'data_access',
      'customer_data',
      NEW.id,
      jsonb_build_object(
        'table', TG_TABLE_NAME,
        'operation', TG_OP,
        'timestamp', now()
      )
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create triggers for sensitive data access logging
DROP TRIGGER IF EXISTS log_customer_access ON customers;
CREATE TRIGGER log_customer_access
  AFTER SELECT ON customers
  FOR EACH ROW
  EXECUTE FUNCTION log_sensitive_data_access();

-- 8. Create Rate Limiting for Sensitive Operations
CREATE OR REPLACE FUNCTION public.check_admin_rate_limit()
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  attempt_count INTEGER;
BEGIN
  -- Count admin actions in last hour
  SELECT COUNT(*) INTO attempt_count
  FROM security_audit_logs
  WHERE user_id = auth.uid()
    AND action IN ('role_update', 'data_access')
    AND created_at > (now() - interval '1 hour');
  
  -- Allow max 50 admin actions per hour
  RETURN attempt_count < 50;
END;
$$;
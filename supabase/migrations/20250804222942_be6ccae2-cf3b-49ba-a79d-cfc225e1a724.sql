-- CRITICAL SECURITY FIXES

-- 1. Fix database functions security by setting search_path
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.handle_transaction_completion() CASCADE;
DROP FUNCTION IF EXISTS public.get_user_businesses(uuid) CASCADE;

-- Recreate functions with proper security
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  business_id_var UUID;
  owner_role_id UUID;
BEGIN
  -- Check if this is a business owner signup (has business_name in metadata)
  IF NEW.raw_user_meta_data ->> 'business_name' IS NOT NULL THEN
    -- Create the business first
    INSERT INTO public.businesses (business_name, owner_id)
    VALUES (
      NEW.raw_user_meta_data ->> 'business_name',
      NEW.id
    )
    RETURNING id INTO business_id_var;
    
    -- Get the owner role ID
    SELECT id INTO owner_role_id FROM public.roles WHERE role_name = 'owner';
    
    -- Create profile as business owner
    INSERT INTO public.profiles (id, first_name, last_name, role, business_id)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'first_name', 'New'),
      COALESCE(NEW.raw_user_meta_data ->> 'last_name', 'User'),
      'owner',
      business_id_var
    );
    
    -- Create user_role entry for the owner
    INSERT INTO public.user_roles (user_id, business_id, role_id)
    VALUES (NEW.id, business_id_var, owner_role_id);
    
  ELSE
    -- Regular user signup (no business)
    INSERT INTO public.profiles (id, first_name, last_name, role)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'first_name', 'New'),
      COALESCE(NEW.raw_user_meta_data ->> 'last_name', 'User'),
      'cashier'
    );
  END IF;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.handle_transaction_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  -- Only process when status changes to 'completed'
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Update stock for each item in the transaction
    INSERT INTO public.stock_movements (product_id, movement_type, quantity_change, reference_id, created_by)
    SELECT 
      ti.product_id,
      'sale',
      -ti.quantity, -- negative because it's a sale
      NEW.id,
      NEW.cashier_id
    FROM public.transaction_items ti
    WHERE ti.transaction_id = NEW.id;
    
    -- Update product stock quantities
    UPDATE public.products
    SET stock_quantity = stock_quantity - ti.quantity,
        updated_at = now()
    FROM public.transaction_items ti
    WHERE ti.transaction_id = NEW.id AND ti.product_id = products.id;
  END IF;
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_user_businesses(user_uuid uuid)
RETURNS TABLE(business_id uuid, business_name text, role_name app_role, is_owner boolean)
LANGUAGE sql
STABLE 
SECURITY DEFINER
SET search_path TO ''
AS $function$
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
$function$;

-- 2. Create security helper function for role checking
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = _user_id
      AND role::text = _role
  )
$$;

-- 3. Fix overly permissive policies - Replace "true" policies with proper business logic

-- Drop existing overly permissive policies
DROP POLICY IF EXISTS "Authenticated users can manage categories" ON public.categories;
DROP POLICY IF EXISTS "Authenticated users can view categories" ON public.categories;
DROP POLICY IF EXISTS "Authenticated users can manage products" ON public.products;
DROP POLICY IF EXISTS "Authenticated users can view products" ON public.products;
DROP POLICY IF EXISTS "Authenticated users can manage customers" ON public.customers;
DROP POLICY IF EXISTS "Authenticated users can view customers" ON public.customers;
DROP POLICY IF EXISTS "Authenticated users can manage transaction items" ON public.transaction_items;
DROP POLICY IF EXISTS "Authenticated users can view transaction items" ON public.transaction_items;
DROP POLICY IF EXISTS "Authenticated users can view transactions" ON public.transactions;
DROP POLICY IF EXISTS "Authenticated users can update transactions" ON public.transactions;
DROP POLICY IF EXISTS "Authenticated users can view stock movements" ON public.stock_movements;

-- Create proper business-scoped policies for categories
CREATE POLICY "Users can view categories for their business" 
ON public.categories FOR SELECT 
USING (
  business_id IS NULL OR 
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

CREATE POLICY "Business users can manage categories" 
ON public.categories FOR ALL 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
)
WITH CHECK (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

-- Create proper business-scoped policies for products
CREATE POLICY "Users can view active products" 
ON public.products FOR SELECT 
USING (
  is_active = true AND (
    business_id IS NULL OR 
    business_id IN (
      SELECT ur.business_id 
      FROM public.user_roles ur 
      WHERE ur.user_id = auth.uid() AND ur.is_active = true
    )
  )
);

CREATE POLICY "Business users can manage products" 
ON public.products FOR ALL 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
)
WITH CHECK (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

-- Create proper business-scoped policies for customers
CREATE POLICY "Users can view customers for their business" 
ON public.customers FOR SELECT 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

CREATE POLICY "Business users can manage customers" 
ON public.customers FOR ALL 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
)
WITH CHECK (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

-- Create proper policies for transactions and transaction items
CREATE POLICY "Users can view transactions for their business" 
ON public.transactions FOR SELECT 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

CREATE POLICY "Users can update transactions for their business" 
ON public.transactions FOR UPDATE 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM public.user_roles ur 
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

CREATE POLICY "Users can view transaction items for their business transactions" 
ON public.transaction_items FOR SELECT 
USING (
  transaction_id IN (
    SELECT t.id FROM public.transactions t
    JOIN public.user_roles ur ON t.business_id = ur.business_id
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

CREATE POLICY "Users can manage transaction items for their business transactions" 
ON public.transaction_items FOR ALL 
USING (
  transaction_id IN (
    SELECT t.id FROM public.transactions t
    JOIN public.user_roles ur ON t.business_id = ur.business_id
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
)
WITH CHECK (
  transaction_id IN (
    SELECT t.id FROM public.transactions t
    JOIN public.user_roles ur ON t.business_id = ur.business_id
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

-- Create proper policies for stock movements
CREATE POLICY "Users can view stock movements for their business" 
ON public.stock_movements FOR SELECT 
USING (
  product_id IN (
    SELECT p.id FROM public.products p
    JOIN public.user_roles ur ON p.business_id = ur.business_id
    WHERE ur.user_id = auth.uid() AND ur.is_active = true
  )
);

-- 4. Enhance order security - ensure proper user_id isolation
-- The existing policies are actually secure, but let's verify they're strict enough
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;
DROP POLICY IF EXISTS "Users can create their own orders" ON public.orders;

CREATE POLICY "Users can view only their own orders" 
ON public.orders FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create orders only for themselves" 
ON public.orders FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- 5. Add audit logging table for security monitoring
CREATE TABLE IF NOT EXISTS public.security_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  action text NOT NULL,
  resource_type text NOT NULL,
  resource_id uuid,
  ip_address inet,
  user_agent text,
  metadata jsonb DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now()
);

ALTER TABLE public.security_audit_logs ENABLE ROW LEVEL SECURITY;

-- Only allow viewing of audit logs by admins/owners
CREATE POLICY "Only admins can view audit logs" 
ON public.security_audit_logs FOR SELECT 
USING (public.has_role(auth.uid(), 'owner') OR public.has_role(auth.uid(), 'admin'));

-- Allow system to insert audit logs
CREATE POLICY "System can insert audit logs" 
ON public.security_audit_logs FOR INSERT 
WITH CHECK (true);

-- 6. Recreate the auth trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
-- Phase 1: Critical RLS Fixes (Fixed)

-- 1. Fix orders table - Remove overly broad business staff policy (already done above)

-- 2. Skip customer_analytics since it's a view - views inherit security from underlying tables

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

-- 4. Fix remaining database functions with proper security
CREATE OR REPLACE FUNCTION public.admin_update_user_role(target_user_id uuid, new_role user_role)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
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

CREATE OR REPLACE FUNCTION public.update_conversation_last_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  UPDATE public.chat_conversations
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_user_balance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  -- Update the user's balance in profiles table
  UPDATE public.profiles 
  SET balance = NEW.balance_after
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.create_customer_from_order()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  -- Only create customer if one doesn't exist with this email
  IF NOT EXISTS (
    SELECT 1 FROM public.customers 
    WHERE email = (NEW.shipping_info->>'email')
  ) THEN
    INSERT INTO public.customers (
      company_name,
      contact_person,
      email,
      phone,
      address,
      tier,
      business_id
    ) VALUES (
      COALESCE(NEW.shipping_info->>'name', 'Individual Customer'),
      COALESCE(NEW.shipping_info->>'name', 'Unknown'),
      NEW.shipping_info->>'email',
      NEW.shipping_info->>'phone',
      CONCAT_WS(', ', 
        NEW.shipping_info->>'address',
        NEW.shipping_info->>'city',
        NEW.shipping_info->>'county'
      ),
      'bronze',
      NULL
    );
  END IF;
  
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_transaction_completion()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  -- Only process when status changes to 'completed'
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    -- Update stock for each item in the transaction
    INSERT INTO public.stock_movements (product_id, movement_type, quantity_change, reference_id, created_by)
    SELECT 
      ti.product_id,
      'sale',
      -ti.quantity,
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
$$;
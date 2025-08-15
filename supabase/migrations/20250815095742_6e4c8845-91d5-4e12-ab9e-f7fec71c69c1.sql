-- Fix customer creation trigger with proper enum casting
CREATE OR REPLACE FUNCTION public.create_customer_from_order()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  -- Create customer for orders with email or name, avoid duplicates
  IF (NEW.shipping_info->>'email' IS NOT NULL AND NEW.shipping_info->>'email' != '') 
     OR (NEW.shipping_info->>'name' IS NOT NULL AND NEW.shipping_info->>'name' != '') THEN
    
    -- Check if customer already exists by email (if provided)
    IF NEW.shipping_info->>'email' IS NOT NULL AND NEW.shipping_info->>'email' != '' THEN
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
          'bronze'::customer_tier,
          NULL
        );
      END IF;
    ELSE
      -- For orders without email, create customer with name + phone combination
      IF NOT EXISTS (
        SELECT 1 FROM public.customers 
        WHERE contact_person = (NEW.shipping_info->>'name') 
        AND phone = (NEW.shipping_info->>'phone')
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
          COALESCE(NEW.shipping_info->>'email', 'no-email-' || extract(epoch from now()) || '@placeholder.com'),
          NEW.shipping_info->>'phone',
          CONCAT_WS(', ', 
            NEW.shipping_info->>'address',
            NEW.shipping_info->>'city',
            NEW.shipping_info->>'county'
          ),
          'bronze'::customer_tier,
          NULL
        );
      END IF;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Trigger existing orders to create missing customers
INSERT INTO public.customers (company_name, contact_person, email, phone, address, tier, business_id)
SELECT DISTINCT
  COALESCE(shipping_info->>'name', 'Individual Customer'),
  COALESCE(shipping_info->>'name', 'Unknown'),
  COALESCE(shipping_info->>'email', 'no-email-' || extract(epoch from now()) || '-' || row_number() OVER () || '@placeholder.com'),
  shipping_info->>'phone',
  CONCAT_WS(', ', 
    shipping_info->>'address',
    shipping_info->>'city',
    shipping_info->>'county'
  ),
  'bronze'::customer_tier,
  NULL
FROM public.orders o
WHERE (shipping_info->>'name' IS NOT NULL AND shipping_info->>'name' != '')
  AND NOT EXISTS (
    SELECT 1 FROM public.customers c 
    WHERE (o.shipping_info->>'email' IS NOT NULL AND c.email = o.shipping_info->>'email')
       OR (o.shipping_info->>'email' IS NULL AND c.contact_person = o.shipping_info->>'name' AND c.phone = o.shipping_info->>'phone')
  );

-- Create table for delivery confirmations
CREATE TABLE IF NOT EXISTS public.delivery_confirmations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id),
  confirmed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  confirmed_by UUID REFERENCES auth.users(id),
  delivery_code TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for delivery confirmations
ALTER TABLE public.delivery_confirmations ENABLE ROW LEVEL SECURITY;

-- Allow users to confirm their own deliveries
CREATE POLICY "Users can confirm their own deliveries" ON public.delivery_confirmations
FOR INSERT WITH CHECK (
  confirmed_by = auth.uid() AND
  order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid())
);

-- Allow viewing delivery confirmations for order owners and admins
CREATE POLICY "View delivery confirmations" ON public.delivery_confirmations
FOR SELECT USING (
  order_id IN (SELECT id FROM public.orders WHERE user_id = auth.uid()) OR
  EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
);

-- Add delivery_code to orders table for verification
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivery_code TEXT;
ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS delivery_confirmed_at TIMESTAMP WITH TIME ZONE;
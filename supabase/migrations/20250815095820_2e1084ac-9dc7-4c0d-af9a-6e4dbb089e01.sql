-- Create missing customers manually for each distinct order customer
DO $$
DECLARE
    order_record RECORD;
BEGIN
    FOR order_record IN 
        SELECT DISTINCT 
            shipping_info->>'name' as customer_name,
            shipping_info->>'email' as customer_email,
            shipping_info->>'phone' as customer_phone,
            CONCAT_WS(', ', 
                shipping_info->>'address',
                shipping_info->>'city',
                shipping_info->>'county'
            ) as customer_address
        FROM public.orders 
        WHERE shipping_info->>'name' IS NOT NULL 
        AND shipping_info->>'name' != ''
    LOOP
        -- Only insert if customer doesn't exist
        IF NOT EXISTS (
            SELECT 1 FROM public.customers 
            WHERE (order_record.customer_email IS NOT NULL AND email = order_record.customer_email)
               OR (order_record.customer_email IS NULL AND contact_person = order_record.customer_name AND phone = order_record.customer_phone)
        ) THEN
            INSERT INTO public.customers (
                company_name,
                contact_person,
                email,
                phone,
                address,
                tier
            ) VALUES (
                COALESCE(order_record.customer_name, 'Individual Customer'),
                COALESCE(order_record.customer_name, 'Unknown'),
                COALESCE(order_record.customer_email, 'no-email-' || extract(epoch from now()) || '@placeholder.com'),
                order_record.customer_phone,
                order_record.customer_address,
                'bronze'::customer_tier
            );
        END IF;
    END LOOP;
END $$;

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
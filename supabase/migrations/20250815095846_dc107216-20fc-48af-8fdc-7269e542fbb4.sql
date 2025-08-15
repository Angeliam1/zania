-- Just create delivery confirmation system and add columns to orders table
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
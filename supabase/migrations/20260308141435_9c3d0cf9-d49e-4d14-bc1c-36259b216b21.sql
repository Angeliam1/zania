
-- BNPL installment plans
CREATE TABLE public.bnpl_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  installments INTEGER NOT NULL DEFAULT 3,
  interest_rate NUMERIC NOT NULL DEFAULT 0,
  min_order_amount NUMERIC NOT NULL DEFAULT 5000,
  max_order_amount NUMERIC NOT NULL DEFAULT 500000,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.bnpl_orders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE,
  plan_id UUID REFERENCES public.bnpl_plans(id),
  total_amount NUMERIC NOT NULL,
  installment_amount NUMERIC NOT NULL,
  installments_paid INTEGER DEFAULT 0,
  total_installments INTEGER NOT NULL,
  next_due_date TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Vendors / Multi-vendor marketplace
CREATE TABLE public.vendors (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  store_name TEXT NOT NULL,
  store_description TEXT,
  logo_url TEXT,
  banner_url TEXT,
  phone TEXT,
  email TEXT,
  address TEXT,
  commission_rate NUMERIC DEFAULT 10,
  total_sales NUMERIC DEFAULT 0,
  total_products INTEGER DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending',
  is_verified BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

CREATE TABLE public.vendor_payouts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  vendor_id UUID NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  payment_method TEXT DEFAULT 'mpesa',
  payment_reference TEXT,
  period_start TIMESTAMP WITH TIME ZONE,
  period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add vendor_id to products table
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS vendor_id UUID REFERENCES public.vendors(id);

-- RLS for BNPL
ALTER TABLE public.bnpl_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bnpl_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "BNPL plans viewable by everyone" ON public.bnpl_plans FOR SELECT USING (true);
CREATE POLICY "Admins manage BNPL plans" ON public.bnpl_plans FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Users can view own BNPL orders" ON public.bnpl_orders FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create BNPL orders" ON public.bnpl_orders FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Admins manage BNPL orders" ON public.bnpl_orders FOR ALL USING (is_admin(auth.uid()));

-- RLS for Vendors
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_payouts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vendors viewable by everyone" ON public.vendors FOR SELECT USING (true);
CREATE POLICY "Users can create vendor profile" ON public.vendors FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Vendors can update own profile" ON public.vendors FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins manage vendors" ON public.vendors FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Vendors can view own payouts" ON public.vendor_payouts FOR SELECT USING (EXISTS (SELECT 1 FROM public.vendors WHERE vendors.id = vendor_payouts.vendor_id AND vendors.user_id = auth.uid()));
CREATE POLICY "Admins manage vendor payouts" ON public.vendor_payouts FOR ALL USING (is_admin(auth.uid()));

-- Insert default BNPL plans
INSERT INTO public.bnpl_plans (name, installments, interest_rate, min_order_amount, max_order_amount) VALUES
  ('Pay in 3', 3, 0, 5000, 200000),
  ('Pay in 6', 6, 5, 10000, 500000),
  ('Pay in 12', 12, 10, 20000, 500000);

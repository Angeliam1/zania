
-- Add missing columns to reviews
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS title TEXT;
ALTER TABLE public.reviews ADD COLUMN IF NOT EXISTS verified_purchase BOOLEAN DEFAULT false;

-- Add missing column to products
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS min_stock_level INTEGER DEFAULT 5;

-- Create customers table (B2B)
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  company_name TEXT NOT NULL,
  contact_person TEXT,
  email TEXT,
  phone TEXT,
  address TEXT,
  tax_id TEXT,
  credit_limit NUMERIC DEFAULT 0,
  tier TEXT DEFAULT 'bronze',
  total_spent NUMERIC DEFAULT 0,
  total_orders INTEGER DEFAULT 0,
  customer_status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage customers" ON public.customers FOR ALL TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Customers viewable by admins" ON public.customers FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

-- Create customer_analytics view
CREATE OR REPLACE VIEW public.customer_analytics WITH (security_invoker = on) AS
SELECT 
  c.id, c.user_id, c.company_name, c.contact_person, c.email, c.phone,
  c.address, c.tax_id, c.credit_limit, c.tier, c.customer_status,
  COALESCE(c.total_spent, 0) as total_spent,
  COALESCE(c.total_orders, 0) as total_orders,
  c.created_at, c.updated_at
FROM public.customers c;

-- Create customer_transactions table
CREATE TABLE public.customer_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  customer_id UUID REFERENCES public.customers(id),
  order_id UUID REFERENCES public.orders(id),
  amount NUMERIC NOT NULL DEFAULT 0,
  type TEXT NOT NULL DEFAULT 'purchase',
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.customer_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage customer transactions" ON public.customer_transactions FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

-- Create security tables
CREATE TABLE public.security_scan_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scan_type TEXT NOT NULL DEFAULT 'manual',
  status TEXT NOT NULL DEFAULT 'pending',
  findings JSONB DEFAULT '[]'::jsonb,
  summary JSONB,
  started_at TIMESTAMPTZ DEFAULT now(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.security_scan_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage security scans" ON public.security_scan_reports FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

CREATE TABLE public.security_fix_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  finding_id TEXT NOT NULL,
  scan_report_id UUID REFERENCES public.security_scan_reports(id),
  title TEXT NOT NULL,
  description TEXT,
  severity TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'open',
  assigned_to UUID REFERENCES auth.users(id),
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.security_fix_tickets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage security tickets" ON public.security_fix_tickets FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

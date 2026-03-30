
-- Fix customer_analytics view - drop and recreate with security_invoker
DROP VIEW IF EXISTS public.customer_analytics;

CREATE VIEW public.customer_analytics
WITH (security_invoker = on)
AS SELECT id, user_id, company_name, contact_person, email, phone, address, tax_id,
  credit_limit, tier, customer_status,
  COALESCE(total_spent, 0::numeric) AS total_spent,
  COALESCE(total_orders, 0) AS total_orders,
  created_at, updated_at
FROM public.customers c;

GRANT SELECT ON public.customer_analytics TO authenticated;

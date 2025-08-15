-- Create a trigger to automatically create customers from orders
CREATE OR REPLACE FUNCTION public.create_customer_from_order()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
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
      NULL -- Will be set based on business context later
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger on orders table
CREATE TRIGGER on_order_created_create_customer
  AFTER INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.create_customer_from_order();

-- Create enhanced customer search view
CREATE OR REPLACE VIEW public.customer_analytics AS
SELECT 
  c.*,
  COUNT(o.id) as total_orders,
  COALESCE(SUM(o.total_amount), 0) as total_spent,
  MAX(o.created_at) as last_order_date,
  CASE 
    WHEN COUNT(o.id) = 0 THEN 'New'
    WHEN COUNT(o.id) BETWEEN 1 AND 3 THEN 'Regular' 
    WHEN COUNT(o.id) BETWEEN 4 AND 10 THEN 'Loyal'
    ELSE 'VIP'
  END as customer_status
FROM public.customers c
LEFT JOIN public.orders o ON c.email = (o.shipping_info->>'email')
GROUP BY c.id;

-- Grant permissions
GRANT SELECT ON public.customer_analytics TO authenticated;
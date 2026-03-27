
CREATE OR REPLACE FUNCTION public.notify_order_placed(
  p_order_id uuid,
  p_order_number text,
  p_user_id uuid,
  p_items jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_vendor_id uuid;
  v_admin_id uuid;
BEGIN
  -- Customer notification
  INSERT INTO public.notifications (user_id, title, message, type, metadata)
  VALUES (
    p_user_id,
    'Order Confirmed — #' || p_order_number,
    'Your order has been placed successfully.',
    'success',
    jsonb_build_object('order_number', p_order_number, 'order_id', p_order_id)
  );

  -- Vendor notifications
  FOR v_vendor_id IN
    SELECT DISTINCT p.vendor_id
    FROM jsonb_array_elements(p_items) AS elem
    JOIN public.products p ON p.id = (elem->>'product_id')::uuid
    WHERE p.vendor_id IS NOT NULL
  LOOP
    INSERT INTO public.notifications (user_id, title, message, type, metadata)
    SELECT v.user_id, 'New Order — #' || p_order_number,
      'A customer ordered one of your products.', 'info',
      jsonb_build_object('order_number', p_order_number, 'order_id', p_order_id)
    FROM public.vendors v WHERE v.id = v_vendor_id AND v.status = 'active';
  END LOOP;

  -- Admin notifications
  FOR v_admin_id IN
    SELECT ur.user_id FROM public.user_roles ur
    JOIN public.roles r ON ur.role_id = r.id
    WHERE r.role_name = 'admin' AND ur.is_active = true LIMIT 5
  LOOP
    INSERT INTO public.notifications (user_id, title, message, type, metadata)
    VALUES (v_admin_id, 'New Order — #' || p_order_number,
      'A new order has been placed.', 'info',
      jsonb_build_object('order_number', p_order_number, 'order_id', p_order_id));
  END LOOP;
END;
$$;

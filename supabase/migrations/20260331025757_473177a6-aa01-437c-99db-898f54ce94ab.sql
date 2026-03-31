
-- 1. Drop existing policies on order_timeline that conflict
DROP POLICY IF EXISTS "Admins can manage order timeline" ON public.order_timeline;
DROP POLICY IF EXISTS "Order timeline viewable by order owner" ON public.order_timeline;

-- 2. Admin full access to order_timeline
CREATE POLICY "Admins full access order_timeline"
ON public.order_timeline
FOR ALL
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

-- 3. Order owner can view timeline
CREATE POLICY "Order owner can view timeline"
ON public.order_timeline
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.orders
    WHERE orders.id = order_timeline.order_id
    AND orders.user_id = auth.uid()
  )
);

-- 4. Vendor restricted insert into order_timeline
CREATE POLICY "Vendors can insert timeline for their orders"
ON public.order_timeline
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN jsonb_array_elements(o.items) AS elem ON TRUE
    JOIN public.products p ON p.id = (elem->>'product_id')::uuid
    JOIN public.vendors v ON v.id = p.vendor_id
    WHERE o.id = order_id
      AND v.user_id = auth.uid()
      AND v.status = 'active'
  )
);

-- 5. Vendor can view timeline for their orders
CREATE POLICY "Vendors can view timeline for their orders"
ON public.order_timeline
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.orders o
    JOIN jsonb_array_elements(o.items) AS elem ON TRUE
    JOIN public.products p ON p.id = (elem->>'product_id')::uuid
    JOIN public.vendors v ON v.id = p.vendor_id
    WHERE o.id = order_timeline.order_id
      AND v.user_id = auth.uid()
      AND v.status = 'active'
  )
);

-- 6. Replace log_order_status_change with SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.log_order_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.order_timeline (
      order_id,
      status,
      changed_by,
      note,
      created_at
    )
    VALUES (
      NEW.id,
      NEW.status,
      auth.uid(),
      'Status changed from ' || OLD.status || ' || to ' || NEW.status,
      now()
    );
  END IF;
  RETURN NEW;
END;
$$;

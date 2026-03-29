
ALTER TABLE public.orders ALTER COLUMN user_id DROP NOT NULL;

DROP POLICY IF EXISTS "Users can create own orders" ON public.orders;

CREATE POLICY "Allow order creation"
ON public.orders FOR INSERT
TO anon, authenticated
WITH CHECK (
  user_id IS NULL OR auth.uid() = user_id
);

CREATE POLICY "Vendors can view orders with their products"
ON public.orders FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM jsonb_array_elements(items) AS elem
    JOIN products p ON p.id = (elem->>'product_id')::uuid
    JOIN vendors v ON v.id = p.vendor_id
    WHERE v.user_id = auth.uid() AND v.status = 'active'
  )
);

CREATE POLICY "Vendors can update orders with their products"
ON public.orders FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM jsonb_array_elements(items) AS elem
    JOIN products p ON p.id = (elem->>'product_id')::uuid
    JOIN vendors v ON v.id = p.vendor_id
    WHERE v.user_id = auth.uid() AND v.status = 'active'
  )
);

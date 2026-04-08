
-- 1. CREATE order_items TABLE
CREATE TABLE public.order_items (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
  vendor_id UUID REFERENCES public.vendors(id) ON DELETE SET NULL,
  product_name TEXT NOT NULL,
  product_image TEXT,
  price NUMERIC NOT NULL DEFAULT 0,
  quantity INTEGER NOT NULL DEFAULT 1 CHECK (quantity > 0),
  line_total NUMERIC GENERATED ALWAYS AS (price * quantity) STORED,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);
CREATE INDEX idx_order_items_product_id ON public.order_items(product_id);
CREATE INDEX idx_order_items_vendor_id ON public.order_items(vendor_id);

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own order items"
  ON public.order_items FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()));

CREATE POLICY "Vendors can view their order items"
  ON public.order_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.vendors WHERE vendors.id = order_items.vendor_id AND vendors.user_id = auth.uid() AND vendors.status = 'active'));

CREATE POLICY "Admins full access order_items"
  ON public.order_items FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()))
  WITH CHECK (public.is_admin(auth.uid()));

-- 2. MIGRATE EXISTING JSONB DATA
INSERT INTO public.order_items (order_id, product_id, vendor_id, product_name, product_image, price, quantity)
SELECT
  o.id,
  (elem->>'product_id')::uuid,
  (elem->>'vendor_id')::uuid,
  COALESCE(elem->>'name', 'Unknown Product'),
  elem->>'image',
  COALESCE((elem->>'price')::numeric, 0),
  COALESCE((elem->>'quantity')::integer, 1)
FROM public.orders o,
LATERAL jsonb_array_elements(o.items) AS elem
WHERE jsonb_typeof(o.items) = 'array';

-- 3. ATOMIC ORDER FUNCTION
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id UUID,
  p_items JSONB,
  p_payment_method TEXT,
  p_shipping_info JSONB,
  p_subtotal NUMERIC,
  p_delivery_fee NUMERIC DEFAULT 0
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_order_id UUID;
  v_order_number TEXT;
  v_total NUMERIC;
  v_item JSONB;
  v_product RECORD;
  v_quantity INT;
BEGIN
  v_order_number := 'ZN-' || extract(epoch from now())::bigint || '-' || upper(substr(md5(random()::text), 1, 4));
  v_total := p_subtotal + p_delivery_fee;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := COALESCE((v_item->>'quantity')::int, 1);
    IF v_quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid quantity for product %', v_item->>'product_id';
    END IF;

    SELECT id, name, price, stock_quantity, vendor_id, image_url
    INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Product % not found', v_item->>'product_id';
    END IF;

    IF v_product.stock_quantity < v_quantity THEN
      RAISE EXCEPTION 'Insufficient stock for "%": requested %, available %', v_product.name, v_quantity, v_product.stock_quantity;
    END IF;
  END LOOP;

  INSERT INTO public.orders (order_number, user_id, status, items, subtotal, delivery_fee, total_amount, payment_method, shipping_info)
  VALUES (v_order_number, p_user_id, 'pending', p_items, p_subtotal, p_delivery_fee, v_total, p_payment_method, p_shipping_info)
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := COALESCE((v_item->>'quantity')::int, 1);

    SELECT id, name, price, stock_quantity, vendor_id, image_url
    INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid;

    INSERT INTO public.order_items (order_id, product_id, vendor_id, product_name, product_image, price, quantity)
    VALUES (
      v_order_id,
      v_product.id,
      v_product.vendor_id,
      COALESCE(v_item->>'name', v_product.name),
      COALESCE(v_item->>'image', v_product.image_url),
      COALESCE((v_item->>'price')::numeric, v_product.price),
      v_quantity
    );

    UPDATE public.products SET stock_quantity = stock_quantity - v_quantity WHERE id = v_product.id;
  END LOOP;

  RETURN jsonb_build_object('id', v_order_id, 'order_number', v_order_number, 'total_amount', v_total, 'status', 'pending');
END;
$$;

-- 4. FIX VENDOR RLS ON ORDERS (use order_items, no JSONB)
DROP POLICY IF EXISTS "Vendors can view orders with their products" ON public.orders;
DROP POLICY IF EXISTS "Vendors can update orders with their products" ON public.orders;

CREATE POLICY "Vendors can view orders with their products"
  ON public.orders FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = orders.id AND v.user_id = auth.uid() AND v.status = 'active'
  ));

CREATE POLICY "Vendors can update orders with their products"
  ON public.orders FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = orders.id AND v.user_id = auth.uid() AND v.status = 'active'
  ));

-- 5. FIX VENDOR RLS ON ORDER_TIMELINE (use order_items)
DROP POLICY IF EXISTS "Vendors can view timeline for their orders" ON public.order_timeline;
DROP POLICY IF EXISTS "Vendors can insert timeline for their orders" ON public.order_timeline;

CREATE POLICY "Vendors can view timeline for their orders"
  ON public.order_timeline FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = order_timeline.order_id AND v.user_id = auth.uid() AND v.status = 'active'
  ));

CREATE POLICY "Vendors can insert timeline for their orders"
  ON public.order_timeline FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.order_items oi
    JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = order_timeline.order_id AND v.user_id = auth.uid() AND v.status = 'active'
  ));

-- 6. FIX enforce_vendor_status_only_update (use order_items)
CREATE OR REPLACE FUNCTION public.enforce_vendor_status_only_update()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_is_admin boolean; v_is_vendor boolean;
BEGIN
  v_is_admin := public.is_admin(auth.uid());
  IF v_is_admin THEN RETURN NEW; END IF;
  SELECT EXISTS (
    SELECT 1 FROM public.order_items oi JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = OLD.id AND v.user_id = auth.uid() AND v.status = 'active'
  ) INTO v_is_vendor;
  IF v_is_vendor THEN
    NEW.items := OLD.items; NEW.subtotal := OLD.subtotal; NEW.delivery_fee := OLD.delivery_fee;
    NEW.total_amount := OLD.total_amount; NEW.shipping_info := OLD.shipping_info;
    NEW.user_id := OLD.user_id; NEW.order_number := OLD.order_number;
    NEW.payment_method := OLD.payment_method; NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END; $$;

-- 7. FIX enforce_status_transition (use order_items)
CREATE OR REPLACE FUNCTION public.enforce_status_transition()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_allowed text[]; v_is_admin boolean; v_is_vendor boolean;
BEGIN
  IF OLD.status IS NOT DISTINCT FROM NEW.status THEN RETURN NEW; END IF;
  v_is_admin := public.is_admin(auth.uid());
  CASE OLD.status
    WHEN 'pending' THEN v_allowed := ARRAY['confirmed','cancelled'];
    WHEN 'confirmed' THEN v_allowed := ARRAY['processing','cancelled'];
    WHEN 'processing' THEN v_allowed := ARRAY['shipped','cancelled'];
    WHEN 'shipped' THEN v_allowed := ARRAY['out_for_delivery','delivered'];
    WHEN 'out_for_delivery' THEN v_allowed := ARRAY['delivered'];
    WHEN 'delivered' THEN v_allowed := ARRAY[]::text[];
    WHEN 'cancelled' THEN v_allowed := ARRAY[]::text[];
    ELSE v_allowed := ARRAY['confirmed','cancelled'];
  END CASE;
  IF NOT (NEW.status = ANY(v_allowed)) THEN
    RAISE EXCEPTION 'Invalid status transition from % to %', OLD.status, NEW.status;
  END IF;
  IF v_is_admin THEN RETURN NEW; END IF;
  SELECT EXISTS (
    SELECT 1 FROM public.order_items oi JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = OLD.id AND v.user_id = auth.uid() AND v.status = 'active'
  ) INTO v_is_vendor;
  IF v_is_vendor THEN
    IF (OLD.status = 'pending' AND NEW.status = 'confirmed') OR
       (OLD.status = 'confirmed' AND NEW.status = 'processing') THEN RETURN NEW;
    ELSE RAISE EXCEPTION 'Vendors can only confirm or process orders.';
    END IF;
  END IF;
  RAISE EXCEPTION 'You do not have permission to change order status';
END; $$;

-- 8. ENABLE REALTIME for order_items
ALTER PUBLICATION supabase_realtime ADD TABLE public.order_items;

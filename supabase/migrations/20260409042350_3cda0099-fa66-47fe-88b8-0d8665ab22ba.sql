
-- 1. Drop legacy JSONB items column from orders
ALTER TABLE public.orders DROP COLUMN IF EXISTS items;

-- 2. Add foreign keys to order_items
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'order_items_order_id_fkey' AND table_name = 'order_items') THEN
    ALTER TABLE public.order_items ADD CONSTRAINT order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'order_items_product_id_fkey' AND table_name = 'order_items') THEN
    ALTER TABLE public.order_items ADD CONSTRAINT order_items_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints WHERE constraint_name = 'order_items_vendor_id_fkey' AND table_name = 'order_items') THEN
    ALTER TABLE public.order_items ADD CONSTRAINT order_items_vendor_id_fkey FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE SET NULL;
  END IF;
END $$;

-- 3. Recreate atomic order function WITHOUT items column
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_user_id uuid,
  p_items jsonb,
  p_payment_method text,
  p_shipping_info jsonb,
  p_subtotal numeric,
  p_delivery_fee numeric DEFAULT 0
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  -- Phase 1: Lock and validate all products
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

  -- Phase 2: Insert order (NO items column)
  INSERT INTO public.orders (order_number, user_id, status, subtotal, delivery_fee, total_amount, payment_method, shipping_info)
  VALUES (v_order_number, p_user_id, 'pending', p_subtotal, p_delivery_fee, v_total, p_payment_method, p_shipping_info)
  RETURNING id INTO v_order_id;

  -- Phase 3: Insert order_items and decrement stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_quantity := COALESCE((v_item->>'quantity')::int, 1);

    SELECT id, name, price, stock_quantity, vendor_id, image_url
    INTO v_product
    FROM public.products
    WHERE id = (v_item->>'product_id')::uuid;

    INSERT INTO public.order_items (order_id, product_id, vendor_id, product_name, product_image, price, quantity, line_total)
    VALUES (
      v_order_id,
      v_product.id,
      v_product.vendor_id,
      COALESCE(v_item->>'name', v_product.name),
      COALESCE(v_item->>'image', v_product.image_url),
      COALESCE((v_item->>'price')::numeric, v_product.price),
      v_quantity,
      COALESCE((v_item->>'price')::numeric, v_product.price) * v_quantity
    );

    UPDATE public.products SET stock_quantity = stock_quantity - v_quantity WHERE id = v_product.id;
  END LOOP;

  RETURN jsonb_build_object('id', v_order_id, 'order_number', v_order_number, 'total_amount', v_total, 'status', 'pending');
END;
$function$;

-- 4. Update enforce_vendor_status_only_update to remove items references
CREATE OR REPLACE FUNCTION public.enforce_vendor_status_only_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE v_is_admin boolean; v_is_vendor boolean;
BEGIN
  v_is_admin := public.is_admin(auth.uid());
  IF v_is_admin THEN RETURN NEW; END IF;
  SELECT EXISTS (
    SELECT 1 FROM public.order_items oi JOIN public.vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = OLD.id AND v.user_id = auth.uid() AND v.status = 'active'
  ) INTO v_is_vendor;
  IF v_is_vendor THEN
    NEW.subtotal := OLD.subtotal; NEW.delivery_fee := OLD.delivery_fee;
    NEW.total_amount := OLD.total_amount; NEW.shipping_info := OLD.shipping_info;
    NEW.user_id := OLD.user_id; NEW.order_number := OLD.order_number;
    NEW.payment_method := OLD.payment_method; NEW.created_at := OLD.created_at;
  END IF;
  RETURN NEW;
END; $function$;

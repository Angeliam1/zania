
-- 1. Enforce vendor can only update STATUS field (not items/totals/customer data)
CREATE OR REPLACE FUNCTION public.enforce_vendor_status_only_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_is_admin boolean;
  v_is_vendor boolean;
BEGIN
  v_is_admin := public.is_admin(auth.uid());
  IF v_is_admin THEN
    RETURN NEW;
  END IF;

  -- Check if user is a vendor with products in this order
  SELECT EXISTS (
    SELECT 1 FROM jsonb_array_elements(OLD.items) AS elem
    JOIN products p ON p.id = (elem.value->>'product_id')::uuid
    JOIN vendors v ON v.id = p.vendor_id
    WHERE v.user_id = auth.uid() AND v.status = 'active'
  ) INTO v_is_vendor;

  IF v_is_vendor THEN
    -- Vendors can ONLY change status - revert everything else
    NEW.items := OLD.items;
    NEW.subtotal := OLD.subtotal;
    NEW.delivery_fee := OLD.delivery_fee;
    NEW.total_amount := OLD.total_amount;
    NEW.shipping_info := OLD.shipping_info;
    NEW.user_id := OLD.user_id;
    NEW.order_number := OLD.order_number;
    NEW.payment_method := OLD.payment_method;
    NEW.created_at := OLD.created_at;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_vendor_status_only ON public.orders;
CREATE TRIGGER enforce_vendor_status_only
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_vendor_status_only_update();

-- 2. Enforce valid status transitions
CREATE OR REPLACE FUNCTION public.enforce_status_transition()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_allowed text[];
BEGIN
  IF OLD.status IS NOT DISTINCT FROM NEW.status THEN
    RETURN NEW;
  END IF;

  -- Admin can also cancel from any state
  IF NEW.status = 'cancelled' AND public.is_admin(auth.uid()) THEN
    RETURN NEW;
  END IF;

  CASE OLD.status
    WHEN 'pending' THEN v_allowed := ARRAY['confirmed', 'cancelled'];
    WHEN 'confirmed' THEN v_allowed := ARRAY['processing', 'cancelled'];
    WHEN 'processing' THEN v_allowed := ARRAY['shipped', 'cancelled'];
    WHEN 'shipped' THEN v_allowed := ARRAY['out_for_delivery', 'delivered'];
    WHEN 'out_for_delivery' THEN v_allowed := ARRAY['delivered'];
    WHEN 'delivered' THEN v_allowed := ARRAY[]::text[];
    WHEN 'cancelled' THEN v_allowed := ARRAY[]::text[];
    ELSE v_allowed := ARRAY['confirmed', 'cancelled'];
  END CASE;

  IF NEW.status = ANY(v_allowed) THEN
    RETURN NEW;
  END IF;

  RAISE EXCEPTION 'Invalid status transition from % to %', OLD.status, NEW.status;
END;
$$;

DROP TRIGGER IF EXISTS enforce_status_transition ON public.orders;
CREATE TRIGGER enforce_status_transition
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_status_transition();

-- 3. Create the order_status_change trigger that was missing
DROP TRIGGER IF EXISTS order_status_change_trigger ON public.orders;
CREATE TRIGGER order_status_change_trigger
  AFTER UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.log_order_status_change();

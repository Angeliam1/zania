
-- TASK 1: Make orders.user_id NOT NULL (remove guest checkout at DB level)
-- First update any existing null user_id orders to prevent migration failure
UPDATE public.orders SET user_id = '00000000-0000-0000-0000-000000000000' WHERE user_id IS NULL;

ALTER TABLE public.orders ALTER COLUMN user_id SET NOT NULL;

-- Remove the anon INSERT policy (no more guest orders)
DROP POLICY IF EXISTS "Allow order creation" ON public.orders;

-- New INSERT policy: authenticated users only, must match their own user_id
CREATE POLICY "Authenticated users can create orders"
ON public.orders FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

-- TASK 3+4: Update status transition trigger to restrict vendors
CREATE OR REPLACE FUNCTION public.enforce_status_transition()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_allowed text[];
  v_is_admin boolean;
  v_is_vendor boolean;
BEGIN
  IF OLD.status IS NOT DISTINCT FROM NEW.status THEN
    RETURN NEW;
  END IF;

  v_is_admin := public.is_admin(auth.uid());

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

  IF NOT (NEW.status = ANY(v_allowed)) THEN
    RAISE EXCEPTION 'Invalid status transition from % to %', OLD.status, NEW.status;
  END IF;

  IF v_is_admin THEN
    RETURN NEW;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM jsonb_array_elements(OLD.items) AS elem
    JOIN products p ON p.id = (elem.value->>'product_id')::uuid
    JOIN vendors v ON v.id = p.vendor_id
    WHERE v.user_id = auth.uid() AND v.status = 'active'
  ) INTO v_is_vendor;

  IF v_is_vendor THEN
    IF (OLD.status = 'pending' AND NEW.status = 'confirmed') OR
       (OLD.status = 'confirmed' AND NEW.status = 'processing') THEN
      RETURN NEW;
    ELSE
      RAISE EXCEPTION 'Vendors can only confirm or process orders. Contact admin for further status changes.';
    END IF;
  END IF;

  RAISE EXCEPTION 'You do not have permission to change order status';
END;
$function$;

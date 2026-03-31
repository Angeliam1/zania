
-- Fix typo in log_order_status_change note text (' || to ' → ' to ')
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
      'Status changed from ' || OLD.status || ' to ' || NEW.status,
      now()
    );
  END IF;
  RETURN NEW;
END;
$$;

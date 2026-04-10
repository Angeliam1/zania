
-- Remove the duplicate trigger (keep enforce_order_status_transition)
DROP TRIGGER IF EXISTS enforce_status_transition ON public.orders;

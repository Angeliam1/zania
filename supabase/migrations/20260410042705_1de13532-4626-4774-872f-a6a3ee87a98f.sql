
-- Remove order_items from realtime (ignore error if not present)
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime DROP TABLE public.order_items;
EXCEPTION WHEN OTHERS THEN
  NULL; -- table may not be in publication
END;
$$;

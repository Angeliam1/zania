-- Enable pg_cron and pg_net extensions for scheduled edge function calls
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Schedule abandoned cart recovery to run every 2 hours
SELECT cron.schedule(
  'abandoned-cart-recovery',
  '0 */2 * * *',
  $$
  SELECT
    net.http_post(
        url:='https://xssrdsymtqxzynnjsyhz.supabase.co/functions/v1/abandoned-cart-recovery',
        headers:='{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inhzc3Jkc3ltdHF4enlubmpzeWh6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQyMTE3NzMsImV4cCI6MjA2OTc4Nzc3M30.Q3YAQcyIj2NtHMcHHi01PwnBoi6Nm3xZRgIwBY5X5QE"}'::jsonb,
        body:=concat('{"time": "', now(), '"}')::jsonb
    ) as request_id;
  $$
);
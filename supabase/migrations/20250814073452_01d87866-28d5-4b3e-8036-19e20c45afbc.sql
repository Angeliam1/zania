-- Fix remaining security issues - Part 2: Fix database functions

-- 1. Drop existing triggers first to avoid dependency issues
DROP TRIGGER IF EXISTS update_conversation_last_message ON public.chat_messages;
DROP TRIGGER IF EXISTS update_customer_transactions_updated_at ON public.customer_transactions;

-- 2. Fix functions with mutable search_path
DROP FUNCTION IF EXISTS public.update_conversation_last_message();
CREATE OR REPLACE FUNCTION public.update_conversation_last_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  UPDATE public.chat_conversations
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  
  RETURN NEW;
END;
$function$;

DROP FUNCTION IF EXISTS public.update_user_balance();
CREATE OR REPLACE FUNCTION public.update_user_balance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  -- Update the user's balance in profiles table
  UPDATE public.profiles 
  SET balance = NEW.balance_after
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$function$;

-- 3. Recreate triggers
CREATE TRIGGER update_conversation_last_message
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_conversation_last_message();

CREATE TRIGGER update_customer_transactions_updated_at
  AFTER INSERT ON public.customer_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_balance();

-- 4. Fix the security definer view issue by creating a regular view
DROP VIEW IF EXISTS public.public_reviews;
CREATE VIEW public.public_reviews AS
SELECT 
  id,
  product_id,
  rating,
  title,
  comment,
  helpful_count,
  verified_purchase,
  created_at,
  updated_at,
  'Anonymous' as reviewer_name
FROM public.reviews;

-- Grant appropriate permissions
GRANT SELECT ON public.public_reviews TO anon, authenticated;
-- Fix remaining security issues - Part 2: Fix database functions with CASCADE

-- 1. Fix functions with mutable search_path using CASCADE
DROP FUNCTION IF EXISTS public.update_conversation_last_message() CASCADE;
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

DROP FUNCTION IF EXISTS public.update_user_balance() CASCADE;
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

-- 2. Recreate all necessary triggers
CREATE TRIGGER update_conversation_last_message
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_conversation_last_message();

CREATE TRIGGER update_balance_after_transaction
  AFTER INSERT ON public.customer_transactions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_balance();
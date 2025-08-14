-- Fix critical security issues

-- 1. Fix profiles table - restrict public access to personal information
DROP POLICY IF EXISTS "Anyone can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view profiles" ON public.profiles;

-- Create secure policies for profiles
CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Business users can view profiles in their business" 
ON public.profiles 
FOR SELECT 
USING (
  business_id IN (
    SELECT ur.business_id 
    FROM user_roles ur 
    WHERE ur.user_id = auth.uid() 
    AND ur.is_active = true
  )
);

-- 2. Fix chat conversations - restrict to authenticated users only
DROP POLICY IF EXISTS "Users can view their own conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Users can create conversations" ON public.chat_conversations;

CREATE POLICY "Users can view their own conversations only"
ON public.chat_conversations
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Authenticated users can create conversations"
ON public.chat_conversations
FOR INSERT
WITH CHECK (auth.uid() = user_id AND auth.role() = 'authenticated');

-- 3. Fix chat messages - ensure proper access control
DROP POLICY IF EXISTS "Users can view messages from their conversations" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can create messages in their conversations" ON public.chat_messages;
DROP POLICY IF EXISTS "Allow message updates for read status" ON public.chat_messages;

CREATE POLICY "Users can view their own conversation messages"
ON public.chat_messages
FOR SELECT
USING (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE user_id = auth.uid()
  )
);

CREATE POLICY "Users can create messages in their own conversations"
ON public.chat_messages
FOR INSERT
WITH CHECK (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE user_id = auth.uid()
  )
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Users can update message read status in their conversations"
ON public.chat_messages
FOR UPDATE
USING (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE user_id = auth.uid()
  )
)
WITH CHECK (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE user_id = auth.uid()
  )
);

-- 4. Secure reviews table - hide user IDs from public view
-- Create a view for public reviews that doesn't expose user IDs
CREATE OR REPLACE VIEW public.public_reviews AS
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

-- Grant select on the view
GRANT SELECT ON public.public_reviews TO anon, authenticated;

-- Update reviews policies to be more restrictive
DROP POLICY IF EXISTS "Anyone can view reviews" ON public.reviews;

CREATE POLICY "Authenticated users can view reviews"
ON public.reviews
FOR SELECT
USING (auth.role() = 'authenticated');

-- 5. Fix database functions with mutable search_path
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
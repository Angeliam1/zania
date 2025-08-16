-- Fix RLS policies for chat tables to allow proper admin access

-- Drop existing restrictive policies for chat_conversations
DROP POLICY IF EXISTS "Admins can view all conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Users can view their own conversations only" ON public.chat_conversations;

-- Create better policies for chat_conversations
CREATE POLICY "Admins can manage all conversations" 
ON public.chat_conversations 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Users can view their own conversations" 
ON public.chat_conversations 
FOR SELECT 
USING (auth.uid() = user_id OR user_id IS NULL);

-- Drop existing restrictive policies for chat_messages  
DROP POLICY IF EXISTS "Admins can manage all messages" ON public.chat_messages;
DROP POLICY IF EXISTS "Users can view their own conversation messages" ON public.chat_messages;

-- Create better policies for chat_messages
CREATE POLICY "Admins can manage all messages" 
ON public.chat_messages 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

CREATE POLICY "Users can view messages in their conversations" 
ON public.chat_messages 
FOR SELECT 
USING (
  conversation_id IN (
    SELECT id FROM public.chat_conversations 
    WHERE user_id = auth.uid() OR user_id IS NULL
  )
);
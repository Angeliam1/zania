-- Update RLS policies to allow anonymous chat users

-- Update chat_conversations policies to allow anonymous users
DROP POLICY IF EXISTS "Users can create conversations" ON public.chat_conversations;
CREATE POLICY "Users can create conversations" 
ON public.chat_conversations 
FOR INSERT 
WITH CHECK ((auth.uid() = user_id) OR (user_id IS NULL) OR (auth.uid() IS NULL));

DROP POLICY IF EXISTS "Users can view their own conversations" ON public.chat_conversations;
CREATE POLICY "Users can view their own conversations" 
ON public.chat_conversations 
FOR SELECT 
USING ((auth.uid() = user_id) OR (user_id IS NULL) OR (auth.uid() IS NULL));

-- Update chat_messages policies to allow anonymous users
DROP POLICY IF EXISTS "Users can create messages in their conversations" ON public.chat_messages;
CREATE POLICY "Users can create messages in their conversations" 
ON public.chat_messages 
FOR INSERT 
WITH CHECK (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE (auth.uid() = user_id) OR (user_id IS NULL) OR (auth.uid() IS NULL)
  )
);

DROP POLICY IF EXISTS "Users can view messages from their conversations" ON public.chat_messages;
CREATE POLICY "Users can view messages from their conversations" 
ON public.chat_messages 
FOR SELECT 
USING (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE (auth.uid() = user_id) OR (user_id IS NULL) OR (auth.uid() IS NULL)
  )
);

-- Allow admins to update messages for marking as read
CREATE POLICY "Allow message updates for read status" 
ON public.chat_messages 
FOR UPDATE 
USING (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE (auth.uid() = user_id) OR (user_id IS NULL) OR (auth.uid() IS NULL)
  )
) 
WITH CHECK (
  conversation_id IN (
    SELECT id FROM chat_conversations 
    WHERE (auth.uid() = user_id) OR (user_id IS NULL) OR (auth.uid() IS NULL)
  )
);
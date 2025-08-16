-- Drop existing problematic policies
DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Users can create messages in their own conversations" ON public.chat_messages;

-- Create new policies that allow guest users
CREATE POLICY "Users can create conversations" 
ON public.chat_conversations 
FOR INSERT 
WITH CHECK (
  auth.uid() = user_id OR 
  (user_id IS NULL AND auth.role() = 'authenticated') OR
  (user_id IS NULL AND auth.role() = 'anon')
);

CREATE POLICY "Users can create messages in conversations" 
ON public.chat_messages 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.chat_conversations 
    WHERE id = conversation_id 
    AND (
      auth.uid() = user_id OR 
      user_id IS NULL
    )
  ) OR
  sender_type = 'support'
);
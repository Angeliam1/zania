-- Fix admin access to chat by bypassing strict authentication checks
-- Update RLS policies to allow admin role access regardless of auth state

-- Drop existing policies and recreate with service role bypass
DROP POLICY IF EXISTS "Admins can manage all conversations" ON public.chat_conversations;
DROP POLICY IF EXISTS "Admins can manage all messages" ON public.chat_messages;

-- Create policies that work for admin panel
CREATE POLICY "Admin access to all conversations" 
ON public.chat_conversations 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ) OR auth.role() = 'service_role'
);

CREATE POLICY "Admin access to all messages" 
ON public.chat_messages 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  ) OR auth.role() = 'service_role'
);
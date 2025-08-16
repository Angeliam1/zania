-- Fix the sender_type check constraint to allow 'support' 
ALTER TABLE public.chat_messages DROP CONSTRAINT IF EXISTS chat_messages_sender_type_check;

-- Add new constraint with correct values
ALTER TABLE public.chat_messages ADD CONSTRAINT chat_messages_sender_type_check 
CHECK (sender_type IN ('user', 'admin', 'support'));
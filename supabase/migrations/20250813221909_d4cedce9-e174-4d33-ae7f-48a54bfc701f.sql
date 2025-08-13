-- Add balance tracking to profiles table
ALTER TABLE public.profiles 
ADD COLUMN balance NUMERIC DEFAULT 0,
ADD COLUMN phone TEXT;

-- Create customer transactions table for balance tracking
CREATE TABLE public.customer_transactions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transaction_type TEXT NOT NULL CHECK (transaction_type IN ('credit', 'debit', 'refund', 'purchase')),
  amount NUMERIC NOT NULL,
  description TEXT,
  reference_id UUID,
  balance_after NUMERIC NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on customer_transactions
ALTER TABLE public.customer_transactions ENABLE ROW LEVEL SECURITY;

-- Create policies for customer_transactions
CREATE POLICY "Users can view their own transactions" 
ON public.customer_transactions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own transactions" 
ON public.customer_transactions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE TRIGGER update_customer_transactions_updated_at
BEFORE UPDATE ON public.customer_transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to update user balance
CREATE OR REPLACE FUNCTION public.update_user_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Update the user's balance in profiles table
  UPDATE public.profiles 
  SET balance = NEW.balance_after
  WHERE id = NEW.user_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-update balance
CREATE TRIGGER update_balance_after_transaction
AFTER INSERT ON public.customer_transactions
FOR EACH ROW
EXECUTE FUNCTION public.update_user_balance();
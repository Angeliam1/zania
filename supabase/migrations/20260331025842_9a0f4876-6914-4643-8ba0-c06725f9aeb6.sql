
-- Allow authenticated users to insert their own transactions
CREATE POLICY "Users can insert own transactions"
ON public.customer_transactions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Allow users to view own transactions
CREATE POLICY "Users can view own transactions"
ON public.customer_transactions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

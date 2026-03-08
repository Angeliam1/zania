
CREATE TABLE public.receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.orders(id) ON DELETE CASCADE NOT NULL,
  receipt_number TEXT NOT NULL UNIQUE,
  receipt_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  pdf_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.receipts ENABLE ROW LEVEL SECURITY;

-- Admins can manage all receipts
CREATE POLICY "Admins can manage receipts" ON public.receipts
  FOR ALL TO authenticated
  USING (public.is_admin(auth.uid()));

-- Users can view receipts for their own orders
CREATE POLICY "Users can view own receipts" ON public.receipts
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = receipts.order_id
        AND orders.user_id = auth.uid()
    )
  );

-- Authenticated users can create receipts for their own orders
CREATE POLICY "Users can create own receipts" ON public.receipts
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = receipts.order_id
        AND orders.user_id = auth.uid()
    )
  );

-- Index for fast lookups
CREATE INDEX idx_receipts_order_id ON public.receipts(order_id);
CREATE INDEX idx_receipts_receipt_number ON public.receipts(receipt_number);

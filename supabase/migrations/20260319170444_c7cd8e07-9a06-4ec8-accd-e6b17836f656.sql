
-- Add enterprise vendor onboarding fields
ALTER TABLE public.vendors
ADD COLUMN IF NOT EXISTS business_registration TEXT,
ADD COLUMN IF NOT EXISTS kra_pin TEXT,
ADD COLUMN IF NOT EXISTS payout_method TEXT DEFAULT 'mpesa',
ADD COLUMN IF NOT EXISTS mpesa_number TEXT,
ADD COLUMN IF NOT EXISTS bank_name TEXT,
ADD COLUMN IF NOT EXISTS bank_account_number TEXT,
ADD COLUMN IF NOT EXISTS bank_account_name TEXT,
ADD COLUMN IF NOT EXISTS agreed_to_terms BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS agreed_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS approved_by UUID;

-- Add RLS policies for vendors to allow active vendors to manage their own products
CREATE POLICY "Active vendors can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.vendors
    WHERE vendors.user_id = auth.uid()
    AND vendors.status = 'active'
    AND vendors.id = products.vendor_id
  )
);

CREATE POLICY "Active vendors can update own products"
ON public.products
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.vendors
    WHERE vendors.user_id = auth.uid()
    AND vendors.status = 'active'
    AND vendors.id = products.vendor_id
  )
);

CREATE POLICY "Active vendors can insert variants"
ON public.product_variants
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.products p
    JOIN public.vendors v ON v.id = p.vendor_id
    WHERE p.id = product_variants.product_id
    AND v.user_id = auth.uid()
    AND v.status = 'active'
  )
);

CREATE POLICY "Active vendors can update own variants"
ON public.product_variants
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.products p
    JOIN public.vendors v ON v.id = p.vendor_id
    WHERE p.id = product_variants.product_id
    AND v.user_id = auth.uid()
    AND v.status = 'active'
  )
);

-- Add features column to products table to store editable features
ALTER TABLE public.products 
ADD COLUMN features jsonb DEFAULT '[]'::jsonb;
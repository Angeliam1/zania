-- Add parent_id column to categories for subcategories support
ALTER TABLE public.categories 
ADD COLUMN IF NOT EXISTS parent_id uuid REFERENCES public.categories(id) ON DELETE SET NULL;

-- Create index for parent_id for faster queries
CREATE INDEX IF NOT EXISTS idx_categories_parent_id ON public.categories(parent_id);
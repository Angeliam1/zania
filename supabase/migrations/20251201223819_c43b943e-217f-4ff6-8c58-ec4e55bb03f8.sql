-- Create product_variants table
CREATE TABLE IF NOT EXISTS public.product_variants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  sku TEXT NOT NULL UNIQUE,
  price NUMERIC NOT NULL,
  cost NUMERIC DEFAULT 0,
  stock_quantity INTEGER NOT NULL DEFAULT 0,
  attributes JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_default BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX idx_product_variants_product_id ON public.product_variants(product_id);
CREATE INDEX idx_product_variants_sku ON public.product_variants(sku);
CREATE INDEX idx_product_variants_attributes ON public.product_variants USING gin(attributes);

-- Enable RLS on product_variants
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

-- Public can view active variants
CREATE POLICY "Public can view active variants"
ON public.product_variants
FOR SELECT
USING (is_active = true);

-- Authenticated users can manage variants
CREATE POLICY "Authenticated users can manage variants"
ON public.product_variants
FOR ALL
USING (auth.role() = 'authenticated');

-- Create trigger for updated_at
CREATE TRIGGER update_product_variants_updated_at
BEFORE UPDATE ON public.product_variants
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Migrate existing products to have default variants
-- Each product becomes a parent with one default variant
INSERT INTO public.product_variants (
  product_id,
  sku,
  price,
  cost,
  stock_quantity,
  attributes,
  is_default,
  is_active
)
SELECT 
  id as product_id,
  sku || '-default' as sku,
  price,
  cost,
  stock_quantity,
  COALESCE(features, '{}'::jsonb) as attributes,
  true as is_default,
  is_active
FROM public.products
WHERE NOT EXISTS (
  SELECT 1 FROM public.product_variants pv WHERE pv.product_id = products.id
);

-- Create view for public products with variants
CREATE OR REPLACE VIEW public.public_products_with_variants AS
SELECT 
  p.id,
  p.name,
  p.description,
  p.category_id,
  p.is_active,
  p.created_at,
  p.updated_at,
  p.image_url,
  p.images,
  (p.stock_quantity > 0 OR EXISTS(SELECT 1 FROM product_variants pv WHERE pv.product_id = p.id AND pv.stock_quantity > 0)) as in_stock,
  COALESCE(
    (SELECT MIN(price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true),
    p.price
  ) as min_price,
  COALESCE(
    (SELECT MAX(price) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true),
    p.price
  ) as max_price,
  (SELECT json_agg(
    json_build_object(
      'id', pv.id,
      'sku', pv.sku,
      'price', pv.price,
      'stock_quantity', pv.stock_quantity,
      'attributes', pv.attributes,
      'is_default', pv.is_default
    )
  ) FROM product_variants pv WHERE pv.product_id = p.id AND pv.is_active = true) as variants
FROM public.products p
WHERE p.is_active = true;
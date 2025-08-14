-- Add foreign key relationship between products and product_images
ALTER TABLE product_images 
ADD CONSTRAINT fk_product_images_product_id 
FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;

-- Fix barcode constraint by making it nullable and allowing duplicates for null values
ALTER TABLE products ALTER COLUMN barcode DROP NOT NULL;
DROP INDEX IF EXISTS products_barcode_key;
CREATE UNIQUE INDEX products_barcode_unique ON products (barcode) WHERE barcode IS NOT NULL;

-- Create a function to generate unique SKUs if not provided
CREATE OR REPLACE FUNCTION generate_unique_sku()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sku IS NULL OR NEW.sku = '' THEN
    NEW.sku := 'SKU-' || EXTRACT(EPOCH FROM NOW())::bigint || '-' || substr(md5(random()::text), 1, 8);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate SKU if not provided
DROP TRIGGER IF EXISTS ensure_unique_sku ON products;
CREATE TRIGGER ensure_unique_sku
  BEFORE INSERT OR UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION generate_unique_sku();
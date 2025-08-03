-- Insert sample categories
INSERT INTO public.categories (name, description) VALUES
('Electronics', 'Electronic devices and gadgets'),
('Smartphones', 'Mobile phones and accessories'),
('Laptops', 'Laptops and computer accessories'),
('Appliances', 'Home and kitchen appliances'),
('Tablets', 'Tablets and e-readers')
ON CONFLICT (name) DO NOTHING;

-- Get category IDs for reference
DO $$
DECLARE
    electronics_id UUID;
    smartphones_id UUID;
    laptops_id UUID;
    appliances_id UUID;
    tablets_id UUID;
BEGIN
    SELECT id INTO electronics_id FROM public.categories WHERE name = 'Electronics';
    SELECT id INTO smartphones_id FROM public.categories WHERE name = 'Smartphones';
    SELECT id INTO laptops_id FROM public.categories WHERE name = 'Laptops';
    SELECT id INTO appliances_id FROM public.categories WHERE name = 'Appliances';
    SELECT id INTO tablets_id FROM public.categories WHERE name = 'Tablets';

    -- Insert sample products
    INSERT INTO public.products (name, sku, description, price, cost, stock_quantity, min_stock_level, category_id, barcode) VALUES
    ('Samsung Galaxy S24 Ultra', 'SAM-S24U-256', 'Latest flagship smartphone with AI features and premium camera system', 145000, 120000, 15, 5, smartphones_id, '8801234567890'),
    ('iPhone 15 Pro Max', 'APL-15PM-256', 'Latest iPhone with titanium design and pro camera system', 165000, 140000, 12, 5, smartphones_id, '8901234567891'),
    ('MacBook Air M3', 'APL-MBA-M3', 'Ultra-thin laptop with M3 chip for professional productivity', 180000, 150000, 8, 3, laptops_id, '8902234567892'),
    ('Dell XPS 13 Plus', 'DEL-XPS13', 'Premium ultrabook with InfinityEdge display', 125000, 100000, 6, 3, laptops_id, '8903234567893'),
    ('LG 55" OLED Smart TV', 'LG-OLED55', '4K OLED Smart TV with perfect blacks and infinite contrast', 95000, 75000, 5, 2, electronics_id, '8904234567894'),
    ('Samsung 65" QLED 4K TV', 'SAM-QLED65', 'Quantum Dot technology for brilliant colors and brightness', 120000, 95000, 4, 2, electronics_id, '8905234567895'),
    ('Sony WH-1000XM5 Headphones', 'SON-WH1000XM5', 'Industry-leading noise canceling wireless headphones', 35000, 25000, 20, 10, electronics_id, '8906234567896'),
    ('iPad Air 5th Gen', 'APL-IPAD-AIR5', 'Powerful tablet with M1 chip for creativity and productivity', 75000, 60000, 10, 5, tablets_id, '8907234567897'),
    ('Dyson V15 Detect', 'DYS-V15', 'Cordless vacuum with laser dust detection', 65000, 50000, 8, 3, appliances_id, '8908234567898'),
    ('Ninja Foodi Air Fryer', 'NIN-FOODI', '8-in-1 air fryer and pressure cooker combination', 25000, 18000, 15, 5, appliances_id, '8909234567899')
    ON CONFLICT (sku) DO NOTHING;
END $$;
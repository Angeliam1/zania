-- Add new columns to products table for Kilimall-style features
ALTER TABLE public.products 
ADD COLUMN IF NOT EXISTS old_price numeric DEFAULT NULL,
ADD COLUMN IF NOT EXISTS delivery_badge_text text DEFAULT 'Fast 1-3 Day Delivery',
ADD COLUMN IF NOT EXISTS is_flash_sale boolean DEFAULT false;

-- Create banners table for hero slider
CREATE TABLE IF NOT EXISTS public.banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text,
  subtitle text,
  image_url text NOT NULL,
  link_url text DEFAULT '/',
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create flash_sales table for countdown timer settings
CREATE TABLE IF NOT EXISTS public.flash_sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text DEFAULT 'Flash Sale',
  end_time timestamp with time zone NOT NULL,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Create icon_grid table for homepage category icons
CREATE TABLE IF NOT EXISTS public.icon_grid (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  icon_name text DEFAULT 'Package',
  icon_color text DEFAULT '#D32F2F',
  bg_color text DEFAULT '#FFEBEE',
  link_url text DEFAULT '/products',
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.flash_sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.icon_grid ENABLE ROW LEVEL SECURITY;

-- Public read access for banners
CREATE POLICY "Public read access for banners" ON public.banners
FOR SELECT USING (is_active = true);

-- Admin manage banners
CREATE POLICY "Admins can manage banners" ON public.banners
FOR ALL USING (public.is_current_user_admin());

-- Public read access for flash_sales
CREATE POLICY "Public read access for flash_sales" ON public.flash_sales
FOR SELECT USING (is_active = true);

-- Admin manage flash_sales
CREATE POLICY "Admins can manage flash_sales" ON public.flash_sales
FOR ALL USING (public.is_current_user_admin());

-- Public read access for icon_grid
CREATE POLICY "Public read access for icon_grid" ON public.icon_grid
FOR SELECT USING (is_active = true);

-- Admin manage icon_grid
CREATE POLICY "Admins can manage icon_grid" ON public.icon_grid
FOR ALL USING (public.is_current_user_admin());

-- Enable realtime for products (for stock updates)
ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
ALTER TABLE public.products REPLICA IDENTITY FULL;

-- Enable realtime for flash_sales (for countdown sync)
ALTER PUBLICATION supabase_realtime ADD TABLE public.flash_sales;
ALTER TABLE public.flash_sales REPLICA IDENTITY FULL;

-- Insert default flash sale entry
INSERT INTO public.flash_sales (title, end_time, is_active)
VALUES ('Flash Sale', now() + interval '24 hours', true);

-- Insert default icon grid items
INSERT INTO public.icon_grid (label, icon_name, icon_color, bg_color, link_url, display_order) VALUES
('Phones', 'Smartphone', '#D32F2F', '#FFEBEE', '/products?category=Smartphones', 1),
('TVs', 'Tv', '#1976D2', '#E3F2FD', '/products?category=TVs', 2),
('Audio', 'Headphones', '#388E3C', '#E8F5E9', '/products?category=Audio', 3),
('Laptops', 'Laptop', '#7B1FA2', '#F3E5F5', '/products?category=Laptops', 4),
('Gaming', 'Gamepad2', '#F57C00', '#FFF3E0', '/products?category=Gaming', 5),
('Home', 'Home', '#0097A7', '#E0F7FA', '/products?category=Home', 6),
('Deals', 'Percent', '#C2185B', '#FCE4EC', '/deals', 7),
('New', 'Sparkles', '#FBC02D', '#FFFDE7', '/products?sort=new', 8);

-- Insert sample banners
INSERT INTO public.banners (title, subtitle, image_url, link_url, display_order) VALUES
('Flash Sale', 'Up to 70% OFF', 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200', '/deals', 1),
('New Arrivals', 'Latest Smartphones', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=1200', '/products?category=Smartphones', 2),
('Free Delivery', 'On Orders Over KSh 2,000', 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200', '/products', 3);

-- Add missing columns to profiles for loyalty
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS loyalty_points INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS referral_code TEXT;

-- Add missing columns to icon_grid_items
ALTER TABLE public.icon_grid_items ADD COLUMN IF NOT EXISTS label TEXT;
ALTER TABLE public.icon_grid_items ADD COLUMN IF NOT EXISTS icon_name TEXT;
ALTER TABLE public.icon_grid_items ADD COLUMN IF NOT EXISTS icon_color TEXT;
ALTER TABLE public.icon_grid_items ADD COLUMN IF NOT EXISTS bg_color TEXT;

-- Create icon_grid as a view of icon_grid_items
CREATE OR REPLACE VIEW public.icon_grid WITH (security_invoker = on) AS
SELECT * FROM public.icon_grid_items;

-- Create membership_tiers table
CREATE TABLE public.membership_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  min_points INTEGER DEFAULT 0,
  discount_percent NUMERIC DEFAULT 0,
  benefits TEXT[],
  color TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.membership_tiers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Membership tiers viewable by everyone" ON public.membership_tiers FOR SELECT USING (true);
CREATE POLICY "Admins can manage membership tiers" ON public.membership_tiers FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

-- Insert default tiers
INSERT INTO public.membership_tiers (name, min_points, discount_percent, benefits, color, icon) VALUES
  ('Bronze', 0, 0, ARRAY['Basic support', 'Order tracking'], '#CD7F32', 'award'),
  ('Silver', 500, 5, ARRAY['Priority support', '5% discount', 'Free delivery'], '#C0C0C0', 'star'),
  ('Gold', 2000, 10, ARRAY['VIP support', '10% discount', 'Free express delivery', 'Early access'], '#FFD700', 'crown'),
  ('Platinum', 5000, 15, ARRAY['Dedicated support', '15% discount', 'Free same-day delivery', 'Exclusive deals', 'Birthday bonus'], '#E5E4E2', 'gem');

-- Add missing columns to notifications
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS link TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS action_url TEXT;

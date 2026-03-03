
-- Loyalty points ledger
CREATE TABLE public.loyalty_points (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  points integer NOT NULL,
  action text NOT NULL, -- 'earned', 'redeemed', 'expired', 'referral_bonus'
  description text,
  reference_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.loyalty_points ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own loyalty points" ON public.loyalty_points
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own loyalty points" ON public.loyalty_points
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Admins can manage loyalty points" ON public.loyalty_points
  FOR ALL USING (is_current_user_admin());

-- Referral codes table
CREATE TABLE public.referrals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id uuid NOT NULL,
  referral_code text NOT NULL UNIQUE,
  referred_email text,
  referred_user_id uuid,
  status text NOT NULL DEFAULT 'pending', -- pending, completed, expired
  reward_points integer NOT NULL DEFAULT 500,
  created_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE public.referrals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own referrals" ON public.referrals
  FOR SELECT USING (auth.uid() = referrer_id OR auth.uid() = referred_user_id);

CREATE POLICY "Users can create referrals" ON public.referrals
  FOR INSERT WITH CHECK (auth.uid() = referrer_id);

CREATE POLICY "Admins can manage referrals" ON public.referrals
  FOR ALL USING (is_current_user_admin());

-- Membership tiers config
CREATE TABLE public.membership_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  min_points integer NOT NULL DEFAULT 0,
  discount_percent numeric NOT NULL DEFAULT 0,
  benefits jsonb DEFAULT '[]'::jsonb,
  icon text DEFAULT 'Star',
  color text DEFAULT '#D32F2F',
  display_order integer DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.membership_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read for tiers" ON public.membership_tiers
  FOR SELECT USING (true);

CREATE POLICY "Admins can manage tiers" ON public.membership_tiers
  FOR ALL USING (is_current_user_admin());

-- Seed default tiers
INSERT INTO public.membership_tiers (name, min_points, discount_percent, benefits, icon, color, display_order) VALUES
  ('Bronze', 0, 0, '["Free delivery on orders over KSh 5,000"]', 'Shield', '#CD7F32', 0),
  ('Silver', 1000, 3, '["Free delivery on all orders", "Priority support"]', 'Award', '#C0C0C0', 1),
  ('Gold', 5000, 5, '["Free delivery", "Priority support", "Early access to deals"]', 'Crown', '#FFD700', 2),
  ('Platinum', 15000, 10, '["Free delivery", "VIP support", "Exclusive deals", "Birthday bonus"]', 'Gem', '#E5E4E2', 3);

-- Add loyalty_points column to profiles if not exists
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'loyalty_points') THEN
    ALTER TABLE public.profiles ADD COLUMN loyalty_points integer NOT NULL DEFAULT 0;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'profiles' AND column_name = 'referral_code') THEN
    ALTER TABLE public.profiles ADD COLUMN referral_code text UNIQUE;
  END IF;
END $$;

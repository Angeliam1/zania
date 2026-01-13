-- Create a default business first
INSERT INTO public.businesses (id, business_name, owner_id, subscription_tier, subscription_status)
VALUES ('00000000-0000-0000-0000-000000000001', 'Digital Den', 'ea1eb44a-3a05-4ad0-b47c-f23eeac64145', 'premium', 'active')
ON CONFLICT (id) DO NOTHING;

-- Insert admin role for the existing admin user
INSERT INTO public.user_roles (user_id, role_id, business_id, is_active)
VALUES (
  'ea1eb44a-3a05-4ad0-b47c-f23eeac64145',
  'cf80839b-914e-4126-bb38-97b790e3fecb',
  '00000000-0000-0000-0000-000000000001',
  true
)
ON CONFLICT DO NOTHING;
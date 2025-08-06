-- Add admin role to current logged-in user
-- First, get the admin role ID and insert it if it doesn't exist
INSERT INTO public.roles (role_name, description)
VALUES ('admin', 'System administrator')
ON CONFLICT (role_name) DO NOTHING;

-- Update the existing user profile to have admin role
UPDATE public.profiles 
SET role = 'admin'
WHERE id = 'ea1eb44a-3a05-4ad0-b47c-f23eeac64145';
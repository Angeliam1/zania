-- Update any existing profile to have admin role
-- This will make the first available user an admin

UPDATE public.profiles 
SET role = 'admin' 
WHERE id = (
  SELECT id 
  FROM public.profiles 
  LIMIT 1
);

-- If no profiles exist, create a simple admin user
DO $$
BEGIN
  -- Check if any profiles exist
  IF NOT EXISTS (SELECT 1 FROM public.profiles LIMIT 1) THEN
    -- Create a basic admin profile entry (user will be created when they sign up)
    INSERT INTO public.profiles (
      id,
      first_name,
      last_name,
      role
    ) 
    SELECT 
      gen_random_uuid(),
      'Admin',
      'User', 
      'admin'
    WHERE NOT EXISTS (SELECT 1 FROM public.profiles WHERE role = 'admin');
  END IF;
END $$;
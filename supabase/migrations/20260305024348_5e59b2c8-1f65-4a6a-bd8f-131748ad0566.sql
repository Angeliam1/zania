
-- Allow users to UPDATE their own pending orders (quantity, address, cancel)
CREATE POLICY "Users can update their own pending orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (
  auth.uid() = user_id 
  AND status = 'pending'
)
WITH CHECK (
  auth.uid() = user_id 
  AND status IN ('pending', 'cancelled')
);

-- Update handle_new_user to gracefully handle anonymous users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  business_id_var UUID;
  owner_role_id UUID;
BEGIN
  -- Skip profile creation for anonymous users
  IF NEW.is_anonymous = true THEN
    -- Create a minimal profile for anonymous users
    INSERT INTO public.profiles (id, first_name, last_name, role)
    VALUES (NEW.id, 'Guest', 'User', 'cashier')
    ON CONFLICT (id) DO NOTHING;
    RETURN NEW;
  END IF;

  -- Check if this is a business owner signup
  IF NEW.raw_user_meta_data ->> 'business_name' IS NOT NULL THEN
    INSERT INTO public.businesses (business_name, owner_id)
    VALUES (NEW.raw_user_meta_data ->> 'business_name', NEW.id)
    RETURNING id INTO business_id_var;
    
    SELECT id INTO owner_role_id FROM public.roles WHERE role_name = 'owner';
    
    INSERT INTO public.profiles (id, first_name, last_name, role, business_id, phone, county, city, address, landmarks)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'first_name', 'New'),
      COALESCE(NEW.raw_user_meta_data ->> 'last_name', 'User'),
      'owner',
      business_id_var,
      NEW.raw_user_meta_data ->> 'phone',
      NEW.raw_user_meta_data ->> 'county',
      NEW.raw_user_meta_data ->> 'city',
      NEW.raw_user_meta_data ->> 'address',
      NEW.raw_user_meta_data ->> 'landmarks'
    );
    
    INSERT INTO public.user_roles (user_id, business_id, role_id)
    VALUES (NEW.id, business_id_var, owner_role_id);
  ELSE
    INSERT INTO public.profiles (id, first_name, last_name, role, phone, county, city, address, landmarks)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data ->> 'first_name', 'New'),
      COALESCE(NEW.raw_user_meta_data ->> 'last_name', 'User'),
      'cashier',
      NEW.raw_user_meta_data ->> 'phone',
      NEW.raw_user_meta_data ->> 'county',
      NEW.raw_user_meta_data ->> 'city',
      NEW.raw_user_meta_data ->> 'address',
      NEW.raw_user_meta_data ->> 'landmarks'
    );
  END IF;
  
  RETURN NEW;
END;
$$;

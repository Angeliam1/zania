-- Update the handle_new_user function to include address fields
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  business_id_var UUID;
  owner_role_id UUID;
BEGIN
  -- Check if this is a business owner signup (has business_name in metadata)
  IF NEW.raw_user_meta_data ->> 'business_name' IS NOT NULL THEN
    -- Create the business first
    INSERT INTO public.businesses (business_name, owner_id)
    VALUES (
      NEW.raw_user_meta_data ->> 'business_name',
      NEW.id
    )
    RETURNING id INTO business_id_var;
    
    -- Get the owner role ID
    SELECT id INTO owner_role_id FROM public.roles WHERE role_name = 'owner';
    
    -- Create profile as business owner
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
    
    -- Create user_role entry for the owner
    INSERT INTO public.user_roles (user_id, business_id, role_id)
    VALUES (NEW.id, business_id_var, owner_role_id);
    
  ELSE
    -- Regular user signup (no business)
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
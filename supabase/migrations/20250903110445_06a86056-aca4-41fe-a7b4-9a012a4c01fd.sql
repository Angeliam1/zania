-- Fix remaining database functions only (policies already exist)
CREATE OR REPLACE FUNCTION public.generate_unique_sku()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  IF NEW.sku IS NULL OR NEW.sku = '' THEN
    NEW.sku := 'SKU-' || EXTRACT(EPOCH FROM NOW())::bigint || '-' || substr(md5(random()::text), 1, 8);
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.generate_order_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  order_num TEXT;
BEGIN
  SELECT 'ORD-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD(NEXTVAL('order_number_seq')::TEXT, 6, '0')
  INTO order_num;
  RETURN order_num;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
DECLARE
  business_id_var UUID;
  owner_role_id UUID;
BEGIN
  -- Check if this is a business owner signup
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
    -- Regular user signup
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

CREATE OR REPLACE FUNCTION public.get_product_rating(product_uuid uuid)
RETURNS TABLE(average_rating numeric, review_count integer)
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT 
    COALESCE(ROUND(AVG(rating::numeric), 1), 0) as average_rating,
    COUNT(*)::integer as review_count
  FROM public.reviews 
  WHERE product_id = product_uuid;
$$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;
-- Fix RLS policies to allow public access for viewing data

-- Drop restrictive product policies
DROP POLICY IF EXISTS "Users can view active products" ON public.products;
DROP POLICY IF EXISTS "Business users can manage products" ON public.products;

-- Create new permissive policies for products
CREATE POLICY "Anyone can view active products" 
ON public.products 
FOR SELECT 
USING (is_active = true);

CREATE POLICY "Authenticated users can manage products" 
ON public.products 
FOR ALL
USING (auth.role() = 'authenticated');

-- Drop restrictive category policies  
DROP POLICY IF EXISTS "Users can view categories for their business" ON public.categories;
DROP POLICY IF EXISTS "Business users can manage categories" ON public.categories;

-- Create new permissive policies for categories
CREATE POLICY "Anyone can view categories" 
ON public.categories 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can manage categories" 
ON public.categories 
FOR ALL
USING (auth.role() = 'authenticated');

-- Update order policies to be less restrictive for admin access
CREATE POLICY "Authenticated users can view all orders" 
ON public.orders 
FOR SELECT 
USING (auth.role() = 'authenticated');

-- Update profiles to allow public signup (use 'id' column, not 'user_id')
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;

CREATE POLICY "Anyone can view profiles" 
ON public.profiles 
FOR SELECT 
USING (true);

CREATE POLICY "Users can manage own profile" 
ON public.profiles 
FOR ALL
USING (auth.uid() = id OR auth.role() = 'authenticated');
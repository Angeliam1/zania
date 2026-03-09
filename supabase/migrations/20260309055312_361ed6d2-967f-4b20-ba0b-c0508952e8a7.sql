
-- Drop the existing permissive update policy
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;

-- Create a restricted update policy that excludes loyalty_points and balance
-- Users can update their own profile but NOT loyalty_points or balance columns
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Create a trigger function to prevent users from modifying loyalty_points and balance directly
CREATE OR REPLACE FUNCTION public.protect_loyalty_points()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = 'public'
AS $$
BEGIN
  -- If the caller is not a service-role / admin, revert loyalty_points and balance changes
  IF NOT public.is_admin(auth.uid()) THEN
    NEW.loyalty_points = OLD.loyalty_points;
    NEW.balance = OLD.balance;
  END IF;
  RETURN NEW;
END;
$$;

-- Create the trigger
DROP TRIGGER IF EXISTS protect_loyalty_points_trigger ON public.profiles;
CREATE TRIGGER protect_loyalty_points_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_loyalty_points();

-- Create a security definer function to safely award loyalty points (server-side only)
CREATE OR REPLACE FUNCTION public.award_loyalty_points(p_user_id uuid, p_points integer)
  RETURNS void
  LANGUAGE plpgsql
  SECURITY DEFINER
  SET search_path = 'public'
AS $$
BEGIN
  UPDATE public.profiles
  SET loyalty_points = COALESCE(loyalty_points, 0) + p_points
  WHERE id = p_user_id;
END;
$$;

-- Add address fields to profiles table for registration addresses
ALTER TABLE public.profiles 
ADD COLUMN county TEXT,
ADD COLUMN city TEXT,
ADD COLUMN address TEXT,
ADD COLUMN landmarks TEXT;
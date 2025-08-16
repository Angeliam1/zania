-- Add image_url column to categories table
ALTER TABLE public.categories 
ADD COLUMN image_url TEXT;

-- Add image_path column for storage reference
ALTER TABLE public.categories 
ADD COLUMN image_path TEXT;

-- Create storage bucket for category images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'category-images', 
  'category-images', 
  true, 
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
);

-- Create storage policies for category images
CREATE POLICY "Public can view category images" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'category-images');

CREATE POLICY "Authenticated users can upload category images" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'category-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can update category images" 
ON storage.objects 
FOR UPDATE 
USING (
  bucket_id = 'category-images' 
  AND auth.role() = 'authenticated'
);

CREATE POLICY "Authenticated users can delete category images" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'category-images' 
  AND auth.role() = 'authenticated'
);
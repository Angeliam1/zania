-- Clear broken image URLs from old paused Supabase project
UPDATE public.products 
SET image_url = NULL, image = NULL 
WHERE image_url LIKE '%xssrdsymtqxzynnjsyhz.supabase.co%' 
   OR image LIKE '%xssrdsymtqxzynnjsyhz.supabase.co%';

-- Also clear any product_images referencing the old storage
DELETE FROM public.product_images 
WHERE image_url LIKE '%xssrdsymtqxzynnjsyhz.supabase.co%';
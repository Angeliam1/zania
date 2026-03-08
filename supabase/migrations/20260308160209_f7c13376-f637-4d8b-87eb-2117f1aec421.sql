-- Auto-categorize products based on name keywords

-- Kitchen Appliances: cookers, blenders, kettles, pressure cookers, stoves, burners, egg boilers
UPDATE public.products SET category_id = 'b5c7a340-7440-4c74-82ac-ec7d29253728'
WHERE lower(name) ~ '(cooker|blender|kettle|stove|burner|oven|gas|pressure|egg boiler|mixer|juice|toaster)';

-- Home Appliances: washing machines, refrigerators, irons, fans, sewing, hair dryer, vacuum
UPDATE public.products SET category_id = '4ace66cf-c033-4395-870a-227569039a5f'
WHERE lower(name) ~ '(washing|refrigerator|fridge|iron |fan|sewing|hair dryer|vacuum|dryer)'
AND category_id IS NULL;

-- TVs & Entertainment: TVs, speakers, soundbar, home theater, multimedia
UPDATE public.products SET category_id = 'e6e191c8-07f2-4084-bb02-5ed9650409bb'
WHERE lower(name) ~ '(tv|television|speaker|soundbar|home theater|multimedia|subwoofer|audio)'
AND category_id IS NULL;

-- Electronics: phones, gadgets, nail lamp, samsung, galaxy
UPDATE public.products SET category_id = '5117af0e-620c-4cb9-8beb-c481fea7998f'
WHERE lower(name) ~ '(phone|galaxy|samsung|nail lamp|lamp|charger|bluetooth|wireless|earbuds|headphone)'
AND category_id IS NULL;

-- Home & Bedding: bedding, bedskirt, pillow, curtain, duvet
UPDATE public.products SET category_id = 'b87de004-c79a-4d15-930f-469893e7c43e'
WHERE lower(name) ~ '(bed|pillow|curtain|duvet|mattress|blanket|luxury)'
AND category_id IS NULL;

-- Water & Cooling: water dispensers, purifiers
UPDATE public.products SET category_id = '76149c0f-086d-4b32-aeac-80f3df3ca4a7'
WHERE lower(name) ~ '(water dispenser|dispenser|purifier|cooler)'
AND category_id IS NULL;

-- Assign remaining uncategorized to Electronics as default
UPDATE public.products SET category_id = '5117af0e-620c-4cb9-8beb-c481fea7998f'
WHERE category_id IS NULL;
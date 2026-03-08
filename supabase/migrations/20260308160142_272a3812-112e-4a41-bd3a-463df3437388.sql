-- Delete old dummy categories
DELETE FROM public.categories;

-- Insert real Digital Den categories matching actual product inventory
INSERT INTO public.categories (id, name, description) VALUES
  (gen_random_uuid(), 'Kitchen Appliances', 'Cookers, blenders, kettles, pressure cookers and kitchen essentials'),
  (gen_random_uuid(), 'Home Appliances', 'Washing machines, refrigerators, irons, fans and home essentials'),
  (gen_random_uuid(), 'TVs & Entertainment', 'Smart TVs, speakers, soundbars and home theater systems'),
  (gen_random_uuid(), 'Electronics', 'Phones, gadgets, nail lamps and electronic devices'),
  (gen_random_uuid(), 'Home & Bedding', 'Bedding sets, home décor and comfort items'),
  (gen_random_uuid(), 'Water & Cooling', 'Water dispensers, purifiers and cooling solutions');
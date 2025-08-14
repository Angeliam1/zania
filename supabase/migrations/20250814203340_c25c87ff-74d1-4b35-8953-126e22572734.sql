-- Add a sample product image to test the image display
INSERT INTO product_images (
    product_id, 
    image_url, 
    image_path,
    display_order, 
    is_primary,
    alt_text
) VALUES (
    '10000000-0000-0000-0000-000000000001', -- iPhone 15 Pro Max
    'https://xssrdsymtqxzynnjsyhz.supabase.co/storage/v1/object/public/product-images/products/dbda6d0f-a885-4bc3-93b9-1d12b9f87643/1755187007627-omi7s4.jpg',
    'products/dbda6d0f-a885-4bc3-93b9-1d12b9f87643/1755187007627-omi7s4.jpg',
    1,
    true,
    'iPhone 15 Pro Max'
);

-- Add another image for the Samsung Galaxy S24 Ultra  
INSERT INTO product_images (
    product_id, 
    image_url, 
    image_path,
    display_order, 
    is_primary,
    alt_text
) VALUES (
    '10000000-0000-0000-0000-000000000002', -- Samsung Galaxy S24 Ultra
    'https://xssrdsymtqxzynnjsyhz.supabase.co/storage/v1/object/public/product-images/products/dbda6d0f-a885-4bc3-93b9-1d12b9f87643/1755187007626-312bo.jpg',
    'products/dbda6d0f-a885-4bc3-93b9-1d12b9f87643/1755187007626-312bo.jpg',
    1,
    true,
    'Samsung Galaxy S24 Ultra'
);
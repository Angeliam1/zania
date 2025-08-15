-- Add image for the gas cooker product
INSERT INTO product_images (
    product_id, 
    image_url, 
    image_path,
    display_order, 
    is_primary,
    alt_text
) VALUES (
    'c0dcacd5-1ce1-4d06-8a70-519f0fbf0d0d', -- AILOYNS GAS COOKER
    'https://xssrdsymtqxzynnjsyhz.supabase.co/storage/v1/object/public/product-images/products/dbda6d0f-a885-4bc3-93b9-1d12b9f87643/1755187007626-312bo.jpg',
    'products/dbda6d0f-a885-4bc3-93b9-1d12b9f87643/1755187007626-312bo.jpg',
    1,
    true,
    'AILOYNS GAS COOKER'
);
-- Create comprehensive test data for the e-commerce platform

-- 1. Create a test business
INSERT INTO businesses (id, business_name, business_email, business_phone, business_address, owner_id, subscription_tier, subscription_status)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Digital Den Electronics',
  'admin@digitalden.com', 
  '+254700123456',
  '123 Tech Street, Nairobi, Kenya',
  (SELECT id FROM profiles LIMIT 1),
  'premium',
  'active'
);

-- 2. Create sample products with realistic data
INSERT INTO products (id, name, description, price, cost, stock_quantity, sku, category_id, image_url, business_id, is_active, min_stock_level) VALUES
-- Smartphones
('10000000-0000-0000-0000-000000000001', 'iPhone 15 Pro Max', 'Latest Apple flagship with A17 Pro chip, titanium design, and advanced camera system', 145000, 120000, 25, 'IPH15PM-256', (SELECT id FROM categories WHERE name = 'Smartphones' LIMIT 1), 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-15-pro-finish-select-202309-6-7inch-naturaltitanium.jpg', '00000000-0000-0000-0000-000000000001', true, 5),
('10000000-0000-0000-0000-000000000002', 'Samsung Galaxy S24 Ultra', 'Premium Android phone with S Pen, 200MP camera, and AI features', 135000, 110000, 30, 'SGS24U-256', (SELECT id FROM categories WHERE name = 'Smartphones' LIMIT 1), 'https://images.samsung.com/is/image/samsung/p6pim/ke/2401/gallery/ke-galaxy-s24-s928-sm-s928bzkeakq-thumb-539573531', '00000000-0000-0000-0000-000000000001', true, 5),
('10000000-0000-0000-0000-000000000003', 'Google Pixel 8 Pro', 'Google AI-powered camera phone with pure Android experience', 95000, 75000, 20, 'GPX8P-128', (SELECT id FROM categories WHERE name = 'Smartphones' LIMIT 1), 'https://lh3.googleusercontent.com/yYQdtXQrZSW-KKy6MJG5zFZFxlE5y5U4VAW9aGwgdoUDr7sOOpOcNz_zH_9BDmcNjT_E=w1000', '00000000-0000-0000-0000-000000000001', true, 5),

-- Laptops
('10000000-0000-0000-0000-000000000004', 'MacBook Pro 16-inch M3 Max', 'Professional laptop with M3 Max chip, 18-hour battery, and Liquid Retina XDR display', 320000, 280000, 15, 'MBP16-M3MAX', (SELECT id FROM categories WHERE name = 'Laptops' LIMIT 1), 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/mbp16-spacegray-select-202310.jpg', '00000000-0000-0000-0000-000000000001', true, 3),
('10000000-0000-0000-0000-000000000005', 'Dell XPS 13 Plus', 'Ultra-premium Windows laptop with InfinityEdge display and haptic touchpad', 180000, 150000, 12, 'DXPS13P-512', (SELECT id FROM categories WHERE name = 'Laptops' LIMIT 1), 'https://i.dell.com/is/image/DellContent/content/dam/ss2/product-images/dell-client-products/notebooks/xps-notebooks/13-9320/media-gallery/notebook-xps-13-9320-nt-blue-gallery-1.psd', '00000000-0000-0000-0000-000000000001', true, 3),
('10000000-0000-0000-0000-000000000006', 'ASUS ROG Strix G15', 'High-performance gaming laptop with RTX 4070 and AMD Ryzen 9', 220000, 180000, 8, 'ASUS-ROG-G15', (SELECT id FROM categories WHERE name = 'Laptops' LIMIT 1), 'https://dlcdnwebimgs.asus.com/gain/A69A3CB2-2A9C-4BBA-A0B8-C4A9C25F7CBE/w1000/h732', '00000000-0000-0000-0000-000000000001', true, 2),

-- Headphones & Audio
('10000000-0000-0000-0000-000000000007', 'AirPods Pro 2nd Gen', 'Active noise cancellation wireless earbuds with spatial audio', 28000, 22000, 40, 'APP2-GEN2', (SELECT id FROM categories WHERE name = 'Headphones & Audio' LIMIT 1), 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/MQD83.jpg', '00000000-0000-0000-0000-000000000001', true, 10),
('10000000-0000-0000-0000-000000000008', 'Sony WH-1000XM5', 'Industry-leading noise canceling wireless headphones', 35000, 28000, 25, 'SONY-WH1000XM5', (SELECT id FROM categories WHERE name = 'Headphones & Audio' LIMIT 1), 'https://www.sony.com/image/5d02da5c4ec1c451ba95154a9c2d4b9f?fmt=png-alpha&wid=660', '00000000-0000-0000-0000-000000000001', true, 8),
('10000000-0000-0000-0000-000000000009', 'Bose QuietComfort Ultra', 'Premium comfort wireless headphones with spatial audio', 42000, 33000, 18, 'BOSE-QCULT', (SELECT id FROM categories WHERE name = 'Headphones & Audio' LIMIT 1), 'https://assets.bose.com/content/dam/cloudassets/Bose_DAM/Web/consumer_electronics/global/products/headphones/qc_ultra_headphones/product_silo_images/QC_Ultra_Headphones_PDP_Ecom-Gallery-B01.png', '00000000-0000-0000-0000-000000000001', true, 5),

-- Gaming
('10000000-0000-0000-0000-000000000010', 'PlayStation 5 Console', 'Latest Sony gaming console with 4K gaming and ray tracing', 75000, 60000, 10, 'PS5-CONSOLE', (SELECT id FROM categories WHERE name = 'Gaming' LIMIT 1), 'https://direct.playstation.com/en-us/consoles/console/playstation5-console.3006646.png', '00000000-0000-0000-0000-000000000001', true, 3),
('10000000-0000-0000-0000-000000000011', 'Xbox Series X', 'Microsoft next-gen console with 12 teraflops of power', 72000, 58000, 8, 'XBOX-SERX', (SELECT id FROM categories WHERE name = 'Gaming' LIMIT 1), 'https://compass-ssl.xbox.com/assets/d4/54/d454ee08-0e9d-4a0e-89ed-5c5e3e7c8773.jpg', '00000000-0000-0000-0000-000000000001', true, 2),
('10000000-0000-0000-0000-000000000012', 'Nintendo Switch OLED', 'Handheld gaming console with vibrant OLED screen', 45000, 35000, 22, 'NSW-OLED', (SELECT id FROM categories WHERE name = 'Gaming' LIMIT 1), 'https://assets.nintendo.com/image/upload/c_fill,w_1200/q_auto:best/f_auto/dpr_2.0/ncom/software/switch/70010000000964/811316e3b3ad8ee7ee06a4b8ecce40e8e2c34b5b', '00000000-0000-0000-0000-000000000001', true, 5),

-- Wearables
('10000000-0000-0000-0000-000000000013', 'Apple Watch Series 9', 'Advanced health and fitness smartwatch with precise tracking', 55000, 42000, 35, 'AW-S9-45MM', (SELECT id FROM categories WHERE name = 'Wearables' LIMIT 1), 'https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/watch-s9-45-pink-sport-band-pink.jpg', '00000000-0000-0000-0000-000000000001', true, 8),
('10000000-0000-0000-0000-000000000014', 'Samsung Galaxy Watch 6', 'Android smartwatch with comprehensive health monitoring', 38000, 30000, 28, 'SGW6-40MM', (SELECT id FROM categories WHERE name = 'Wearables' LIMIT 1), 'https://images.samsung.com/is/image/samsung/p6pim/ke/2307/gallery/ke-galaxy-watch6-r930-sm-r930nzeakq-thumb-537207618', '00000000-0000-0000-0000-000000000001', true, 8);

-- 3. Create sample customers
INSERT INTO customers (id, company_name, contact_person, email, phone, address, business_id, tier, current_balance, credit_limit, loyalty_points) VALUES
('20000000-0000-0000-0000-000000000001', 'TechCorp Ltd', 'John Doe', 'john.doe@techcorp.com', '+254701234567', '456 Business Ave, Nairobi', '00000000-0000-0000-0000-000000000001', 'gold', 0, 500000, 1250),
('20000000-0000-0000-0000-000000000002', 'StartupHub Kenya', 'Jane Smith', 'jane@startuphub.ke', '+254712345678', '789 Innovation St, Nairobi', '00000000-0000-0000-0000-000000000001', 'silver', 0, 300000, 850),
('20000000-0000-0000-0000-000000000003', 'Retail Solutions', 'Mike Johnson', 'mike@retailsolutions.co.ke', '+254723456789', '321 Commerce Rd, Mombasa', '00000000-0000-0000-0000-000000000001', 'bronze', 0, 100000, 320);

-- 4. Create sample orders with realistic data
INSERT INTO orders (id, user_id, order_number, status, subtotal, delivery_fee, total_amount, payment_method, items, shipping_info, created_at) VALUES
('30000000-0000-0000-0000-000000000001', 
 (SELECT id FROM profiles LIMIT 1),
 'ORD-2024-001',
 'delivered',
 145000,
 1500,
 146500,
 'M-Pesa',
 '[{"id":"10000000-0000-0000-0000-000000000001","name":"iPhone 15 Pro Max","price":145000,"quantity":1}]'::jsonb,
 '{"name":"John Doe","phone":"+254701234567","address":"123 Test Street, Nairobi","county":"Nairobi","delivery_instructions":"Call when arrived"}'::jsonb,
 NOW() - INTERVAL '5 days'
),
('30000000-0000-0000-0000-000000000002',
 (SELECT id FROM profiles LIMIT 1),
 'ORD-2024-002', 
 'shipped',
 63000,
 2000,
 65000,
 'Card',
 '[{"id":"10000000-0000-0000-0000-000000000007","name":"AirPods Pro 2nd Gen","price":28000,"quantity":1},{"id":"10000000-0000-0000-0000-000000000008","name":"Sony WH-1000XM5","price":35000,"quantity":1}]'::jsonb,
 '{"name":"Jane Smith","phone":"+254712345678","address":"456 Audio Lane, Mombasa","county":"Mombasa","delivery_instructions":"Handle with care"}'::jsonb,
 NOW() - INTERVAL '2 days'
),
('30000000-0000-0000-0000-000000000003',
 (SELECT id FROM profiles LIMIT 1),
 'ORD-2024-003',
 'processing', 
 75000,
 2500,
 77500,
 'Bank Transfer',
 '[{"id":"10000000-0000-0000-0000-000000000010","name":"PlayStation 5 Console","price":75000,"quantity":1}]'::jsonb,
 '{"name":"Mike Johnson","phone":"+254723456789","address":"789 Gaming Road, Kisumu","county":"Kisumu","delivery_instructions":"Signature required"}'::jsonb,
 NOW() - INTERVAL '1 day'
);

-- 5. Create sample reviews
INSERT INTO reviews (id, product_id, user_id, rating, title, comment, verified_purchase, helpful_count) VALUES
('40000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', (SELECT id FROM profiles LIMIT 1), 5, 'Excellent phone!', 'The iPhone 15 Pro Max exceeded my expectations. Camera quality is outstanding and battery life is impressive.', true, 12),
('40000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000007', (SELECT id FROM profiles LIMIT 1), 4, 'Great sound quality', 'AirPods Pro 2nd Gen have amazing noise cancellation. Only wish battery life was longer.', true, 8),
('40000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000004', (SELECT id FROM profiles LIMIT 1), 5, 'Perfect for work', 'MacBook Pro M3 Max handles all my video editing tasks smoothly. Worth every penny!', false, 15);

-- 6. Create sample notifications
INSERT INTO notifications (id, user_id, type, title, message, metadata) VALUES
('50000000-0000-0000-0000-000000000001', (SELECT id FROM profiles LIMIT 1), 'order', 'Order Shipped', 'Your order ORD-2024-002 has been shipped and is on its way!', '{"order_id":"30000000-0000-0000-0000-000000000002","tracking_number":"TRK123456"}'::jsonb),
('50000000-0000-0000-0000-000000000002', (SELECT id FROM profiles LIMIT 1), 'promotion', 'Flash Sale Alert', 'Limited time offer: 20% off all gaming accessories!', '{"discount":20,"category":"Gaming","expires":"2024-12-31"}'::jsonb),
('50000000-0000-0000-0000-000000000003', (SELECT id FROM profiles LIMIT 1), 'info', 'Welcome to Digital Den', 'Thank you for joining Digital Den! Explore our latest electronics and exclusive deals.', '{}'::jsonb);

-- 7. Create sample chat conversations for testing live chat
INSERT INTO chat_conversations (id, user_id, user_name, user_email, subject, status) VALUES
('60000000-0000-0000-0000-000000000001', (SELECT id FROM profiles LIMIT 1), 'John Doe', 'john.doe@example.com', 'Question about iPhone 15 Pro Max', 'active'),
('60000000-0000-0000-0000-000000000002', NULL, 'Guest User', 'guest@example.com', 'Shipping inquiry', 'active'),
('60000000-0000-0000-0000-000000000003', (SELECT id FROM profiles LIMIT 1), 'Jane Smith', 'jane.smith@example.com', 'Return request', 'resolved');

-- 8. Create sample chat messages
INSERT INTO chat_messages (id, conversation_id, sender_type, sender_id, message, is_read) VALUES
('70000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000001', 'user', (SELECT id FROM profiles LIMIT 1), 'Hi, I want to know more about the iPhone 15 Pro Max camera features?', true),
('70000000-0000-0000-0000-000000000002', '60000000-0000-0000-0000-000000000001', 'admin', (SELECT id FROM profiles LIMIT 1), 'Hello! The iPhone 15 Pro Max features a 48MP main camera with 5x telephoto zoom. Would you like to know more about any specific camera feature?', false),
('70000000-0000-0000-0000-000000000003', '60000000-0000-0000-0000-000000000002', 'guest', NULL, 'How long does shipping take to Mombasa?', true),
('70000000-0000-0000-0000-000000000004', '60000000-0000-0000-0000-000000000002', 'admin', (SELECT id FROM profiles LIMIT 1), 'Shipping to Mombasa typically takes 2-3 business days. We offer express delivery for faster service.', false);
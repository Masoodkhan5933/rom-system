-- Seed catalog + tables + coupons (run AFTER creating demo auth users via scripts/seed-demo-users.mjs)
-- Safe to re-run for empty catalog tables

INSERT INTO public.restaurant_settings (id, name, tagline, email, support_email, phone, address)
VALUES (
  1,
  'Savora',
  'Modern Restaurant Order Management',
  'hello@savora.com',
  'orders@savora.com',
  '+1 (555) 123-4567',
  '123 Culinary Avenue, Food District, NY 10001'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- Categories (fixed UUIDs for seed references)
INSERT INTO public.categories (id, name, description, image, sort_order, subcategories) VALUES
  ('11111111-1111-1111-1111-111111111101', 'Starters', 'Begin your meal with our signature appetizers',
   'https://images.unsplash.com/photo-1541014742521-403175a6c0d2?w=400&h=300&fit=crop', 1,
   '[{"id":"sub-1","name":"Soups"},{"id":"sub-2","name":"Salads"}]'::jsonb),
  ('11111111-1111-1111-1111-111111111102', 'Mains', 'Hearty main courses crafted by our chefs',
   'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop', 2,
   '[{"id":"sub-3","name":"Grills"},{"id":"sub-4","name":"Pasta"},{"id":"sub-5","name":"Seafood"}]'::jsonb),
  ('11111111-1111-1111-1111-111111111103', 'Desserts', 'Sweet endings to perfect your dining experience',
   'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400&h=300&fit=crop', 3, '[]'::jsonb),
  ('11111111-1111-1111-1111-111111111104', 'Beverages', 'Refreshing drinks and specialty coffees',
   'https://images.unsplash.com/photo-1546173159-315724a31696?w=400&h=300&fit=crop', 4,
   '[{"id":"sub-6","name":"Hot Drinks"},{"id":"sub-7","name":"Cold Drinks"}]'::jsonb)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.menu_items (
  id, category_id, subcategory_id, name, description, image, base_price, sizes, addons,
  is_available, is_popular, is_featured, prep_time_minutes, tags, discount_percent
) VALUES
(
  '22222222-2222-2222-2222-222222222201',
  '11111111-1111-1111-1111-111111111101', 'sub-1',
  'Truffle Mushroom Soup',
  'Creamy wild mushroom soup with truffle oil and fresh herbs',
  'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400&h=300&fit=crop',
  899,
  '[{"id":"size-s","name":"Regular","priceModifier":0},{"id":"size-l","name":"Large","priceModifier":300}]'::jsonb,
  '[{"id":"addon-1","name":"Garlic Bread","price":299}]'::jsonb,
  TRUE, TRUE, TRUE, 12, ARRAY['vegetarian','gluten-free-option'], NULL
),
(
  '22222222-2222-2222-2222-222222222202',
  '11111111-1111-1111-1111-111111111101', 'sub-2',
  'Mediterranean Salad',
  'Mixed greens, feta, olives, cherry tomatoes with lemon vinaigrette',
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop',
  1099, '[]'::jsonb,
  '[{"id":"addon-2","name":"Grilled Chicken","price":499},{"id":"addon-3","name":"Avocado","price":199}]'::jsonb,
  TRUE, FALSE, FALSE, 8, ARRAY['healthy','vegetarian'], NULL
),
(
  '22222222-2222-2222-2222-222222222203',
  '11111111-1111-1111-1111-111111111102', 'sub-3',
  'Wagyu Ribeye Steak',
  'Premium A5 wagyu ribeye with roasted vegetables and red wine jus',
  'https://images.unsplash.com/photo-1600891964092-4316c288032e?w=400&h=300&fit=crop',
  4599,
  '[{"id":"size-8oz","name":"8 oz","priceModifier":0},{"id":"size-12oz","name":"12 oz","priceModifier":1500}]'::jsonb,
  '[{"id":"addon-4","name":"Truffle Butter","price":399},{"id":"addon-5","name":"Side of Fries","price":499}]'::jsonb,
  TRUE, TRUE, TRUE, 25, ARRAY['signature','premium'], 10
),
(
  '22222222-2222-2222-2222-222222222204',
  '11111111-1111-1111-1111-111111111102', 'sub-4',
  'Lobster Linguine',
  'Fresh lobster tail with handmade linguine in saffron cream sauce',
  'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?w=400&h=300&fit=crop',
  3299, '[]'::jsonb,
  '[{"id":"addon-6","name":"Extra Lobster","price":1299}]'::jsonb,
  TRUE, TRUE, TRUE, 22, ARRAY['seafood','signature'], NULL
),
(
  '22222222-2222-2222-2222-222222222205',
  '11111111-1111-1111-1111-111111111102', 'sub-5',
  'Pan-Seared Salmon',
  'Atlantic salmon with asparagus, lemon butter, and capers',
  'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400&h=300&fit=crop',
  2799, '[]'::jsonb, '[]'::jsonb,
  TRUE, FALSE, FALSE, 18, ARRAY['healthy','seafood'], NULL
),
(
  '22222222-2222-2222-2222-222222222206',
  '11111111-1111-1111-1111-111111111103', NULL,
  'Dark Chocolate Lava Cake',
  'Warm chocolate cake with molten center, vanilla bean ice cream',
  'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?w=400&h=300&fit=crop',
  999, '[]'::jsonb,
  '[{"id":"addon-7","name":"Extra Ice Cream","price":299}]'::jsonb,
  TRUE, TRUE, FALSE, 15, ARRAY['dessert','signature'], NULL
),
(
  '22222222-2222-2222-2222-222222222207',
  '11111111-1111-1111-1111-111111111104', 'sub-6',
  'Artisan Latte',
  'Double shot espresso with steamed oat milk and latte art',
  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop',
  549,
  '[{"id":"size-sm","name":"Small","priceModifier":0},{"id":"size-md","name":"Medium","priceModifier":100},{"id":"size-lg","name":"Large","priceModifier":200}]'::jsonb,
  '[{"id":"addon-8","name":"Extra Shot","price":150},{"id":"addon-9","name":"Vanilla Syrup","price":75}]'::jsonb,
  TRUE, FALSE, FALSE, 5, ARRAY['coffee','hot'], NULL
),
(
  '22222222-2222-2222-2222-222222222208',
  '11111111-1111-1111-1111-111111111104', 'sub-7',
  'Fresh Berry Smoothie',
  'Blend of strawberries, blueberries, banana, and Greek yogurt',
  'https://images.unsplash.com/photo-1505252585467-126954ef3521?w=400&h=300&fit=crop',
  699, '[]'::jsonb,
  '[{"id":"addon-10","name":"Protein Boost","price":199}]'::jsonb,
  TRUE, FALSE, TRUE, 5, ARRAY['healthy','cold'], NULL
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ingredients (name, unit, quantity, min_stock, expiry_date, supplier) VALUES
  ('Atlantic Salmon', 'kg', 12, 5, '2026-12-15', 'Ocean Fresh Co.'),
  ('Wagyu Beef', 'kg', 3, 5, '2026-12-12', 'Premium Meats Ltd.'),
  ('Fresh Lobster', 'pcs', 8, 4, '2026-12-10', 'Harbor Seafood'),
  ('Truffle Oil', 'ml', 500, 100, NULL, 'Gourmet Imports'),
  ('Dark Chocolate', 'kg', 15, 3, NULL, 'Cocoa Masters'),
  ('Espresso Beans', 'kg', 2, 5, NULL, 'Artisan Roasters'),
  ('Mixed Greens', 'kg', 6, 3, '2026-12-11', 'Farm Direct'),
  ('Fresh Berries', 'kg', 4, 2, '2026-12-09', 'Berry Farms');

INSERT INTO public.coupons (code, description, discount_type, discount_value, min_order_amount, max_uses, used_count, is_active, expires_at) VALUES
  ('WELCOME20', '20% off your first order', 'percentage', 20, 1500, 1000, 45, TRUE, '2026-12-31'),
  ('SAVE10', '$10 off orders over $50', 'fixed', 1000, 5000, 500, 120, TRUE, NULL),
  ('FREESHIP', 'Free delivery on any order', 'fixed', 499, 2000, 200, 78, TRUE, '2026-09-30')
ON CONFLICT (code) DO NOTHING;

INSERT INTO public.restaurant_tables (number, seats, status)
SELECT g, CASE WHEN g % 3 = 0 THEN 6 ELSE 4 END, 'available'::public.table_status
FROM generate_series(1, 12) AS g
ON CONFLICT (number) DO NOTHING;

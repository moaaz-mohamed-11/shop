-- Seed: 35 sample products across the 5 categories created by 202605070002_catalog.sql.
-- Idempotent: ON CONFLICT (barcode) DO NOTHING — re-running this file is safe.
--
-- Run in Supabase Studio → SQL Editor (or via `supabase db push` / `supabase db execute`).
-- Requires the categories to be present (they are, from the catalog migration).

with cat as (
  select
    (select id from public.categories where name = 'Electronics') as electronics,
    (select id from public.categories where name = 'Apparel')     as apparel,
    (select id from public.categories where name = 'Home')        as home,
    (select id from public.categories where name = 'Beauty')      as beauty,
    (select id from public.categories where name = 'Grocery')     as grocery
)
insert into public.products (name, description, price, currency, category_id, image_url, barcode, stock, is_active)
select * from (values
  -- Electronics ---------------------------------------------------------------
  ('Wireless Earbuds Pro',     'Active noise cancellation, 24-hour battery life with charging case, IPX4 sweat resistance.',     129.99, 'USD', (select electronics from cat), 'https://picsum.photos/seed/earbuds-pro/600/600',   '1000000000017', 80, true),
  ('Smart Watch Series 7',     'Always-on AMOLED display, blood oxygen + heart rate, GPS, water resistant to 50m.',              249.00, 'USD', (select electronics from cat), 'https://picsum.photos/seed/smart-watch/600/600',   '1000000000024', 45, true),
  ('4K Action Camera',         'Stabilised 4K60 video, 12MP photos, waterproof to 10m without housing.',                         199.50, 'USD', (select electronics from cat), 'https://picsum.photos/seed/action-cam/600/600',    '1000000000031', 30, true),
  ('Bluetooth Speaker XL',     '40W stereo with deep bass, 18-hour playback, party-pair two for true wireless stereo.',          89.00,  'USD', (select electronics from cat), 'https://picsum.photos/seed/bt-speaker/600/600',    '1000000000048', 60, true),
  ('USB-C Hub 8-in-1',         'HDMI 4K, two USB-A 3.0, SD + microSD, 100W PD pass-through.',                                    39.99,  'USD', (select electronics from cat), 'https://picsum.photos/seed/usb-hub/600/600',       '1000000000055', 120, true),
  ('Mechanical Keyboard RGB',  'Tenkeyless layout, hot-swappable brown switches, per-key RGB, USB-C.',                           109.00, 'USD', (select electronics from cat), 'https://picsum.photos/seed/mech-keyb/600/600',     '1000000000062', 25, true),
  ('Portable Power Bank 20K',  '20,000 mAh, 22.5W fast charge, dual USB-C, charges a phone ~4× over.',                           45.00,  'USD', (select electronics from cat), 'https://picsum.photos/seed/power-bank/600/600',    '1000000000079', 150, true),

  -- Apparel -------------------------------------------------------------------
  ('Classic Cotton T-Shirt',   '100% combed cotton, pre-shrunk, available in heather grey.',                                     19.99,  'USD', (select apparel from cat),     'https://picsum.photos/seed/cotton-tee/600/600',   '2000000000014', 200, true),
  ('Slim-Fit Denim Jeans',     'Stretch denim with mid-rise, dark indigo wash.',                                                 59.00,  'USD', (select apparel from cat),     'https://picsum.photos/seed/slim-jeans/600/600',   '2000000000021', 90, true),
  ('Lightweight Hoodie',       'French terry, kangaroo pocket, drawstring hood.',                                                49.50,  'USD', (select apparel from cat),     'https://picsum.photos/seed/hoodie/600/600',       '2000000000038', 120, true),
  ('Running Sneakers',         'Cushioned EVA midsole, breathable knit upper, lightweight.',                                     89.99,  'USD', (select apparel from cat),     'https://picsum.photos/seed/sneakers/600/600',     '2000000000045', 75, true),
  ('Merino Wool Beanie',       'Soft merino wool, ribbed knit, fits most.',                                                      24.00,  'USD', (select apparel from cat),     'https://picsum.photos/seed/beanie/600/600',       '2000000000052', 0,   true),
  ('Full-Grain Leather Belt',  'Italian leather, brushed nickel buckle, 35 mm width.',                                           39.00,  'USD', (select apparel from cat),     'https://picsum.photos/seed/leather-belt/600/600', '2000000000069', 60, true),
  ('Linen Button-Down Shirt',  '100% European linen, mother-of-pearl buttons, relaxed cut.',                                     69.00,  'USD', (select apparel from cat),     'https://picsum.photos/seed/linen-shirt/600/600',  '2000000000076', 40, true),

  -- Home ----------------------------------------------------------------------
  ('Scented Soy Candle',       '40-hour burn, hand-poured soy wax, sandalwood + amber notes.',                                   22.00,  'USD', (select home from cat),        'https://picsum.photos/seed/soy-candle/600/600',   '3000000000011', 110, true),
  ('Memory Foam Pillow',       'Cooling gel-infused memory foam, washable bamboo cover.',                                        45.00,  'USD', (select home from cat),        'https://picsum.photos/seed/memory-pillow/600/600','3000000000028', 70, true),
  ('Stainless Coffee Press',   '34-oz French press, double-mesh filter, dishwasher-safe.',                                       29.99,  'USD', (select home from cat),        'https://picsum.photos/seed/french-press/600/600', '3000000000035', 85, true),
  ('Cotton Throw Blanket',     'Chunky-knit cotton, 50 × 60 in, machine washable.',                                              55.00,  'USD', (select home from cat),        'https://picsum.photos/seed/throw-blanket/600/600','3000000000042', 35, true),
  ('Ceramic Plant Pot 6"',     'Hand-glazed stoneware with drainage tray.',                                                      18.50,  'USD', (select home from cat),        'https://picsum.photos/seed/plant-pot/600/600',    '3000000000059', 140, true),
  ('LED Desk Lamp',            'Dimmable, 5 color temperatures, USB-C charging port in base.',                                   42.00,  'USD', (select home from cat),        'https://picsum.photos/seed/desk-lamp/600/600',    '3000000000066', 55, true),
  ('Bamboo Cutting Board',     'End-grain bamboo, 14 × 10 in, juice groove and side handles.',                                   27.00,  'USD', (select home from cat),        'https://picsum.photos/seed/bamboo-board/600/600', '3000000000073', 95, true),

  -- Beauty --------------------------------------------------------------------
  ('Hydrating Face Serum',     'Hyaluronic acid + niacinamide, fragrance-free, 30 ml.',                                          34.00,  'USD', (select beauty from cat),      'https://picsum.photos/seed/face-serum/600/600',   '4000000000018', 130, true),
  ('Vitamin C Cleanser',       'Gentle gel cleanser with 5% vitamin C and aloe, 150 ml.',                                        18.00,  'USD', (select beauty from cat),      'https://picsum.photos/seed/vitc-cleanser/600/600','4000000000025', 110, true),
  ('Argan Hair Oil',           'Cold-pressed Moroccan argan oil, 50 ml dropper bottle.',                                         24.00,  'USD', (select beauty from cat),      'https://picsum.photos/seed/argan-oil/600/600',    '4000000000032', 90, true),
  ('Lip Balm Trio',            'Three balms: vanilla, peppermint, citrus. Beeswax + shea butter.',                               12.00,  'USD', (select beauty from cat),      'https://picsum.photos/seed/lip-balm/600/600',     '4000000000049', 220, true),
  ('Mineral Sunscreen SPF 50', 'Zinc-based, reef-safe, lightweight, 100 ml.',                                                    21.99,  'USD', (select beauty from cat),      'https://picsum.photos/seed/sunscreen/600/600',    '4000000000056', 150, true),
  ('Aloe Body Lotion',         'Fast-absorbing, 24-hour hydration, 250 ml pump.',                                                15.50,  'USD', (select beauty from cat),      'https://picsum.photos/seed/body-lotion/600/600',  '4000000000063', 100, true),
  ('Bamboo Bristle Hairbrush', 'Boar bristle + bamboo handle, reduces frizz.',                                                   16.00,  'USD', (select beauty from cat),      'https://picsum.photos/seed/hairbrush/600/600',    '4000000000070', 80, true),

  -- Grocery -------------------------------------------------------------------
  ('Single-Origin Coffee 250g','Ethiopia Yirgacheffe, medium roast, whole bean.',                                                14.00,  'USD', (select grocery from cat),     'https://picsum.photos/seed/coffee-beans/600/600', '5000000000015', 200, true),
  ('Extra Virgin Olive Oil',   'Cold-pressed, single-estate, 500 ml dark glass bottle.',                                         19.50,  'USD', (select grocery from cat),     'https://picsum.photos/seed/olive-oil/600/600',    '5000000000022', 160, true),
  ('Raw Honey 500g',           'Wildflower honey, unfiltered, glass jar.',                                                       12.00,  'USD', (select grocery from cat),     'https://picsum.photos/seed/raw-honey/600/600',    '5000000000039', 140, true),
  ('Dark Chocolate Bar 70%',   '85g bar, single-origin Ecuadorian cacao.',                                                       4.50,   'USD', (select grocery from cat),     'https://picsum.photos/seed/dark-choc/600/600',    '5000000000046', 300, true),
  ('Whole-Grain Pasta 500g',   'Bronze-die extruded, organic durum wheat.',                                                      6.00,   'USD', (select grocery from cat),     'https://picsum.photos/seed/pasta/600/600',        '5000000000053', 240, true),
  ('Himalayan Pink Salt 1kg',  'Fine grind, mineral-rich, refillable jar.',                                                      9.00,   'USD', (select grocery from cat),     'https://picsum.photos/seed/pink-salt/600/600',    '5000000000060', 180, true),
  ('Matcha Tea Powder 50g',    'Ceremonial-grade, stone-ground, vacuum-sealed.',                                                 28.00,  'USD', (select grocery from cat),     'https://picsum.photos/seed/matcha/600/600',       '5000000000077', 95, true)
) as v(name, description, price, currency, category_id, image_url, barcode, stock, is_active)
on conflict (barcode) do nothing;

-- Sanity check: how many products do we have now?
-- select count(*) from public.products;

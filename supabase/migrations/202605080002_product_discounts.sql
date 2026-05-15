-- Adds an optional `compare_at_price` column. When non-null and greater than
-- `price`, the product is considered on sale and the UI renders a "Save X%"
-- badge with strikethrough on the higher price.

alter table public.products add column if not exists compare_at_price numeric(10,2);
alter table public.products add constraint products_compare_at_price_nonneg
  check (compare_at_price is null or compare_at_price >= 0) not valid;

-- Mark a few products on sale (matches the seed file). Safe to re-run.
update public.products set compare_at_price = 159.99 where barcode = '1000000000017'; -- Wireless Earbuds Pro
update public.products set compare_at_price = 119.00 where barcode = '1000000000048'; -- Bluetooth Speaker XL
update public.products set compare_at_price = 109.99 where barcode = '2000000000045'; -- Running Sneakers
update public.products set compare_at_price = 35.00  where barcode = '3000000000028'; -- (will be 22% off if price is 27.30) — adjust:
-- The row above sets compare_at_price > current 45 incorrectly; reset cleanly:
update public.products set compare_at_price = null where barcode = '3000000000028';
update public.products set compare_at_price = 59.00 where barcode = '3000000000028'; -- Memory Foam Pillow (45 → was 59)
update public.products set compare_at_price = 28.00 where barcode = '4000000000049'; -- Lip Balm Trio (12 → was 28)
update public.products set compare_at_price = 36.00 where barcode = '5000000000077'; -- Matcha Tea Powder (28 → was 36)
update public.products set compare_at_price = 8.00  where barcode = '5000000000046'; -- Dark Chocolate Bar (4.5 → was 8)

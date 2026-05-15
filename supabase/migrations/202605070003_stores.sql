-- Feature 7: Store Locator
-- Physical store locations rendered as map markers.

create table if not exists public.stores (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  city text,
  country text,
  lat double precision not null,
  lng double precision not null,
  phone text,
  hours text,
  created_at timestamptz not null default now()
);

create index if not exists stores_geo_idx on public.stores (lat, lng);

alter table public.stores enable row level security;

drop policy if exists "stores public read" on public.stores;
create policy "stores public read"
  on public.stores for select
  using (true);

-- Seed: 5 sample locations spread across major cities so the map has data
-- regardless of where the developer is testing from.
insert into public.stores (name, address, city, country, lat, lng, phone, hours) values
  ('expo-shop Cairo Downtown',     '15 Talaat Harb St',          'Cairo',     'Egypt',          30.0464,  31.2357, '+20 2 1234 5678', 'Sun-Thu 10:00-22:00'),
  ('expo-shop Cairo Maadi',        '7 Road 9, Maadi',            'Cairo',     'Egypt',          29.9602,  31.2569, '+20 2 2345 6789', 'Daily 09:00-23:00'),
  ('expo-shop Riyadh Olaya',       'Olaya Street, near Centria', 'Riyadh',    'Saudi Arabia',   24.6889,  46.6857, '+966 11 234 5678','Daily 10:00-23:00'),
  ('expo-shop Dubai Marina',       'Marina Walk, Pier 7',        'Dubai',     'UAE',            25.0805,  55.1403, '+971 4 123 4567', 'Daily 10:00-00:00'),
  ('expo-shop London Soho',        '12 Soho Square',             'London',    'United Kingdom', 51.5152,  -0.1322, '+44 20 7123 4567','Mon-Sat 09:00-21:00')
on conflict do nothing;

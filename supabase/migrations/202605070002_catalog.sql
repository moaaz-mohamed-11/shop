-- Feature 2: Product Listing (also serves Features 3, 4, 14, 17)
-- Categories + products + a public Storage bucket for product images.
-- Realtime publication is enabled on products so Feature 17 can subscribe to stock changes.

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

drop policy if exists "categories public read" on public.categories;
create policy "categories public read"
  on public.categories for select
  using (true);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  currency text not null default 'USD',
  category_id uuid references public.categories(id) on delete set null,
  image_url text,
  barcode text unique,
  stock int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products(category_id);
create index if not exists products_barcode_idx on public.products(barcode);
create index if not exists products_active_created_idx on public.products(is_active, created_at desc);

alter table public.products enable row level security;

drop policy if exists "products public read" on public.products;
create policy "products public read"
  on public.products for select
  using (is_active = true);

-- Reuse the set_updated_at() function from the auth migration if present;
-- recreate it idempotently in case migrations are run out of order.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Realtime: required by Feature 17 (Realtime Stock Updates).
do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename  = 'products'
  ) then
    execute 'alter publication supabase_realtime add table public.products';
  end if;
end$$;

-- Storage bucket for product images (Feature 3 uploads here).
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

-- Anyone can read product images; only authenticated users can upload.
-- (Lock down further with an admin role once you have one.)
drop policy if exists "product images public read" on storage.objects;
create policy "product images public read"
  on storage.objects for select
  using (bucket_id = 'products');

drop policy if exists "product images authed upload" on storage.objects;
create policy "product images authed upload"
  on storage.objects for insert
  with check (bucket_id = 'products' and auth.role() = 'authenticated');

drop policy if exists "product images authed update" on storage.objects;
create policy "product images authed update"
  on storage.objects for update
  using (bucket_id = 'products' and auth.role() = 'authenticated');

-- Tiny seed so the screen renders something out of the box.
insert into public.categories (name, icon, sort_order) values
  ('Electronics','laptop',1),
  ('Apparel','tshirt-crew',2),
  ('Home','home',3),
  ('Beauty','flower',4),
  ('Grocery','cart',5)
on conflict (name) do nothing;

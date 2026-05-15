-- Saved shipping addresses, per user.
-- Used by Checkout (instead of re-entering on every order) and by an
-- AddressesScreen reachable from Profile.

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text,                 -- "Home", "Work", etc. (optional)
  name text not null,
  line1 text not null,
  line2 text,
  city text not null,
  region text,
  postal_code text not null,
  country text not null,
  phone text,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists addresses_user_idx on public.addresses(user_id, created_at desc);

-- Only one default per user. Partial unique index ignores rows where is_default=false.
create unique index if not exists addresses_one_default_per_user
  on public.addresses(user_id) where is_default;

alter table public.addresses enable row level security;

drop policy if exists "users manage own addresses" on public.addresses;
create policy "users manage own addresses"
  on public.addresses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Reuse the set_updated_at() function from the auth migration.
drop trigger if exists addresses_set_updated_at on public.addresses;
create trigger addresses_set_updated_at
  before update on public.addresses
  for each row execute function public.set_updated_at();

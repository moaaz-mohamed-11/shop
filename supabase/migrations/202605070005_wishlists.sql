-- Feature 14: Wishlist
-- Per-user list of favourite products. Composite PK so a (user, product) pair
-- can only appear once and toggling is a single upsert/delete.

create table if not exists public.wishlists (
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists wishlists_user_idx on public.wishlists(user_id, created_at desc);

alter table public.wishlists enable row level security;

drop policy if exists "users manage own wishlist" on public.wishlists;
create policy "users manage own wishlist"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

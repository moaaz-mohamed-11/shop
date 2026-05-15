-- Feature 10: Secure Checkout (also serves Features 13, 9)
-- orders + order_items tables, RLS so users only see their own,
-- and a transactional place_order() RPC that validates + decrements stock.

do $$
begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type order_status as enum ('pending','paid','shipped','delivered','cancelled');
  end if;
end$$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  status order_status not null default 'pending',
  subtotal numeric(10,2) not null check (subtotal >= 0),
  tax numeric(10,2) not null default 0 check (tax >= 0),
  total numeric(10,2) not null check (total >= 0),
  currency text not null default 'USD',
  shipping_address jsonb not null,
  payment_method text,
  created_at timestamptz not null default now()
);

create index if not exists orders_user_idx on public.orders(user_id, created_at desc);

alter table public.orders enable row level security;

drop policy if exists "users read own orders" on public.orders;
create policy "users read own orders"
  on public.orders for select
  using (auth.uid() = user_id);

-- Inserts go through place_order() (security definer); no direct insert policy needed.
-- A permissive insert policy would be a security hole — leave it out.

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id),
  name text not null,
  unit_price numeric(10,2) not null check (unit_price >= 0),
  quantity int not null check (quantity > 0)
);

create index if not exists order_items_order_idx on public.order_items(order_id);

alter table public.order_items enable row level security;

drop policy if exists "users read own order items" on public.order_items;
create policy "users read own order items"
  on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));

-- ----------------------------------------------------------------------------
-- place_order(p_items, p_address, p_payment_method) returns uuid
--
-- Single transaction:
--   * Validates auth, locks every requested product row (FOR UPDATE)
--   * Verifies stock for each line, raising a friendly exception if short
--   * Computes subtotal + currency from the *server* prices (never trusts client)
--   * Inserts orders row, then order_items rows
--   * Decrements products.stock atomically
--   * Returns the new order id
--
-- Client passes:
--   p_items   = jsonb array of { product_id: uuid, quantity: int }
--   p_address = jsonb object (free-form shipping fields)
-- ----------------------------------------------------------------------------
create or replace function public.place_order(
  p_items jsonb,
  p_address jsonb,
  p_payment_method text default 'card_stub'
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_order_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_currency text := 'USD';
  v_first boolean := true;
  v_item record;
  v_product record;
begin
  if v_user_id is null then
    raise exception 'auth_required' using errcode = '28000';
  end if;

  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'cart_empty' using errcode = '22023';
  end if;

  -- Pass 1: validate stock and compute totals from server prices.
  for v_item in
    select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity int)
  loop
    if v_item.quantity is null or v_item.quantity <= 0 then
      raise exception 'invalid_quantity' using errcode = '22023';
    end if;

    select id, name, price, currency, stock, is_active
      into v_product
      from public.products
      where id = v_item.product_id
      for update;

    if not found or v_product.is_active = false then
      raise exception 'product_unavailable: %', v_item.product_id using errcode = 'P0002';
    end if;

    if v_product.stock < v_item.quantity then
      raise exception 'insufficient_stock: % (have %, need %)', v_product.name, v_product.stock, v_item.quantity using errcode = 'P0001';
    end if;

    v_subtotal := v_subtotal + (v_product.price * v_item.quantity);
    if v_first then
      v_currency := v_product.currency;
      v_first := false;
    end if;
  end loop;

  -- Pass 2: write order, lines, decrement stock.
  insert into public.orders (user_id, status, subtotal, total, currency, shipping_address, payment_method)
    values (v_user_id, 'paid', v_subtotal, v_subtotal, v_currency, p_address, p_payment_method)
    returning id into v_order_id;

  for v_item in
    select * from jsonb_to_recordset(p_items) as x(product_id uuid, quantity int)
  loop
    select id, name, price into v_product from public.products where id = v_item.product_id;

    insert into public.order_items (order_id, product_id, name, unit_price, quantity)
      values (v_order_id, v_item.product_id, v_product.name, v_product.price, v_item.quantity);

    update public.products
      set stock = stock - v_item.quantity,
          updated_at = now()
      where id = v_item.product_id;
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, text) from public;
grant execute on function public.place_order(jsonb, jsonb, text) to authenticated;

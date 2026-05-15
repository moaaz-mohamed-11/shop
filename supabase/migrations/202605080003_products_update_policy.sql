-- Adds an UPDATE policy on public.products so authenticated users can persist
-- changes (e.g. image_url after Feature 3 uploads). Without this, the previous
-- migration's SELECT-only RLS silently dropped UPDATEs and uploads appeared
-- to do nothing.
--
-- Open follow-up: tighten this to a `vendor` role once roles exist.

drop policy if exists "products authed update" on public.products;
create policy "products authed update"
  on public.products for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

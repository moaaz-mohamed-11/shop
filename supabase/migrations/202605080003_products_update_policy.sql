

drop policy if exists "products authed update" on public.products;
create policy "products authed update"
  on public.products for update
  using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

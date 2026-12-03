begin;

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 80),
  category text not null check (category in ('Entretenimiento', 'Productividad', 'Diseño', 'Almacenamiento', 'Educación', 'Otros')),
  plan text not null check (plan in ('paid', 'trial', 'free', 'one_off')),
  amount numeric(12, 2) not null default 0 check (amount >= 0 and amount <> 'NaN'::numeric),
  currency text not null default 'PEN' check (currency in ('PEN', 'USD', 'EUR')),
  frequency text not null default 'monthly' check (frequency in ('monthly', 'quarterly', 'yearly', 'manual')),
  start_date date not null,
  renewal_date date,
  notes text not null default '' check (char_length(notes) <= 500),
  created_at timestamptz not null default now(),
  check (renewal_date is null or renewal_date >= start_date),
  check (plan = 'free' or renewal_date is not null),
  check (plan <> 'free' or amount = 0),
  check (plan in ('paid', 'trial') or frequency = 'manual')
);

create index if not exists subscriptions_owner_id_idx on public.subscriptions(owner_id);
alter table public.subscriptions enable row level security;

revoke all on table public.subscriptions from public, anon, authenticated;
grant select, delete on table public.subscriptions to authenticated;
grant insert (name, category, plan, amount, currency, frequency, start_date, renewal_date, notes)
  on table public.subscriptions to authenticated;
grant update (name, category, plan, amount, currency, frequency, start_date, renewal_date, notes)
  on table public.subscriptions to authenticated;

drop policy if exists "Read own subscriptions" on public.subscriptions;
create policy "Read own subscriptions" on public.subscriptions
  for select to authenticated using ((select auth.uid()) = owner_id);

drop policy if exists "Create own subscriptions" on public.subscriptions;
create policy "Create own subscriptions" on public.subscriptions
  for insert to authenticated with check ((select auth.uid()) = owner_id);

drop policy if exists "Update own subscriptions" on public.subscriptions;
create policy "Update own subscriptions" on public.subscriptions
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Delete own subscriptions" on public.subscriptions;
create policy "Delete own subscriptions" on public.subscriptions
  for delete to authenticated using ((select auth.uid()) = owner_id);

commit;

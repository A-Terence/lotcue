-- Lotcue v1 schema
-- Run this in Supabase SQL editor after creating a project.

create extension if not exists "pgcrypto";

-- Profiles extend auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  display_name text,
  role text not null default 'member' check (role in ('admin', 'member')),
  telegram_chat_id text unique,
  telegram_allowed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.signals (
  id uuid primary key default gen_random_uuid(),
  symbol text not null,
  timeframe text not null,
  direction text not null check (direction in ('buy', 'sell')),
  entry_low numeric not null,
  entry_high numeric not null,
  stop_loss numeric not null,
  take_profit numeric not null,
  reason text not null,
  strategy text not null default 'ema_pullback_v1',
  status text not null default 'open'
    check (status in ('open', 'hit_tp', 'hit_sl', 'expired', 'cancelled')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  outcome_r numeric,
  source text not null default 'mt4_scanner'
);

create index if not exists signals_created_at_idx on public.signals (created_at desc);
create index if not exists signals_status_idx on public.signals (status);
create index if not exists signals_symbol_idx on public.signals (symbol);

-- Did the user take the trade? Matched from MT4 watcher later.
create table if not exists public.signal_takes (
  id uuid primary key default gen_random_uuid(),
  signal_id uuid not null references public.signals (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  taken boolean not null default false,
  broker_ticket text,
  open_price numeric,
  close_price numeric,
  result text check (result in ('win', 'loss', 'be', 'open', 'unknown')),
  matched_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists signal_takes_signal_id_idx on public.signal_takes (signal_id);

-- Optional: price snapshots for grading without MT4 connected
create table if not exists public.signal_grades (
  signal_id uuid primary key references public.signals (id) on delete cascade,
  graded_at timestamptz not null default now(),
  method text not null default 'price_path',
  notes text
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.signals enable row level security;
alter table public.signal_takes enable row level security;
alter table public.signal_grades enable row level security;

-- Members can read signals; only service role inserts from MT4
create policy "profiles_read_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "signals_read_authenticated"
  on public.signals for select
  to authenticated
  using (true);

create policy "signal_takes_read_own"
  on public.signal_takes for select
  using (auth.uid() = user_id);

create policy "signal_takes_insert_own"
  on public.signal_takes for insert
  with check (auth.uid() = user_id);

create policy "signal_grades_read_authenticated"
  on public.signal_grades for select
  to authenticated
  using (true);

-- Needed when "Grant API access to new tables automatically" is off
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;
alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated, service_role;

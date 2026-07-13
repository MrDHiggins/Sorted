-- Sorted MVP — initial schema. Idempotent.

create extension if not exists "pgcrypto";

-- ---------- enums ----------
do $$ begin
  create type platform as enum ('instagram','tiktok','youtube','other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type sa_city as enum ('cape_town','johannesburg','durban','pretoria','other');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tier as enum ('free','starter','pro');
exception when duplicate_object then null; end $$;

do $$ begin
  create type invoice_status as enum ('draft','sent','paid','overdue','cancelled');
exception when duplicate_object then null; end $$;

do $$ begin
  create type expense_category as enum
    ('equipment','software','data_and_phone','home_studio','shoot_travel','wardrobe','other');
exception when duplicate_object then null; end $$;

-- ---------- updated_at trigger ----------
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end $$ language plpgsql;

-- ---------- users_profile ----------
create table if not exists users_profile (
  id uuid primary key references auth.users(id) on delete cascade,
  creator_name text,
  handle text unique,
  primary_platform platform,
  follower_counts jsonb not null default '{}'::jsonb,
  city sa_city,
  sa_tax_number text,
  is_vat_registered boolean not null default false,
  vat_number text,
  banking_details jsonb,
  tier tier not null default 'free',
  onboarding_completed_at timestamptz,
  latest_tax_snapshot jsonb,
  contact_email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table users_profile enable row level security;

drop policy if exists "own profile" on users_profile;
create policy "own profile" on users_profile
  for all using (auth.uid() = id) with check (auth.uid() = id);

-- Public media kit reads: only the fields the /kit/[handle] page needs,
-- exposed through a security-definer function rather than open row access.
create or replace function public_media_kit(kit_handle text)
returns table (
  creator_name text, handle text, primary_platform platform,
  follower_counts jsonb, city sa_city, contact_email text
) language sql security definer set search_path = public as $$
  select creator_name, handle, primary_platform, follower_counts, city, contact_email
  from users_profile where handle = kit_handle and onboarding_completed_at is not null;
$$;
grant execute on function public_media_kit(text) to anon, authenticated;

-- Auto-create profile on signup.
create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.users_profile (id, contact_email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

drop trigger if exists users_profile_updated on users_profile;
create trigger users_profile_updated before update on users_profile
  for each row execute function set_updated_at();

-- ---------- brands ----------
create table if not exists brands (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  contact_person text,
  email text,
  phone text,
  vat_number text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table brands enable row level security;
drop policy if exists "own brands" on brands;
create policy "own brands" on brands
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists brands_user_idx on brands(user_id);
drop trigger if exists brands_updated on brands;
create trigger brands_updated before update on brands
  for each row execute function set_updated_at();

-- ---------- invoices ----------
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invoice_number text not null,
  brand_id uuid not null references brands(id),
  issue_date date not null,
  due_date date not null,
  status invoice_status not null default 'draft',
  subtotal numeric(12,2) not null default 0,
  vat_amount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  currency text not null default 'ZAR',
  notes text,
  paid_at timestamptz,
  sent_at timestamptz,
  pdf_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, invoice_number)
);
alter table invoices enable row level security;
drop policy if exists "own invoices" on invoices;
create policy "own invoices" on invoices
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists invoices_user_idx on invoices(user_id);
create index if not exists invoices_status_idx on invoices(user_id, status);
drop trigger if exists invoices_updated on invoices;
create trigger invoices_updated before update on invoices
  for each row execute function set_updated_at();

-- ---------- invoice_line_items ----------
create table if not exists invoice_line_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade,
  description text not null,
  quantity integer not null default 1,
  unit_price numeric(12,2) not null default 0,
  usage_rights_period text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table invoice_line_items enable row level security;
drop policy if exists "own line items" on invoice_line_items;
create policy "own line items" on invoice_line_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists line_items_invoice_idx on invoice_line_items(invoice_id);

-- ---------- expenses ----------
create table if not exists expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric(12,2) not null,
  category expense_category not null,
  description text not null,
  expense_date date not null,
  receipt_url text,
  deductible_pct integer not null default 100 check (deductible_pct in (0,50,100)),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table expenses enable row level security;
drop policy if exists "own expenses" on expenses;
create policy "own expenses" on expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create index if not exists expenses_user_date_idx on expenses(user_id, expense_date);
drop trigger if exists expenses_updated on expenses;
create trigger expenses_updated before update on expenses
  for each row execute function set_updated_at();

-- ---------- tax_calculations (append-only) ----------
create table if not exists tax_calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  calculation_date date not null default current_date,
  tax_year text not null,
  rules_version text not null,
  gross_income numeric(12,2) not null,
  deductible_expenses numeric(12,2) not null,
  taxable_income numeric(12,2) not null,
  estimated_annual_tax numeric(12,2) not null,
  estimated_provisional_payment_aug numeric(12,2) not null,
  estimated_provisional_payment_feb numeric(12,2) not null,
  rolling_12m_turnover numeric(12,2) not null,
  inputs jsonb not null,
  created_at timestamptz not null default now()
);
alter table tax_calculations enable row level security;
drop policy if exists "read own calcs" on tax_calculations;
create policy "read own calcs" on tax_calculations
  for select using (auth.uid() = user_id);
-- Append-only: inserts come from the edge function (service role). No user update/delete.
create index if not exists tax_calcs_user_idx on tax_calculations(user_id, created_at desc);

-- ---------- tax_rules (public read, admin managed) ----------
create table if not exists tax_rules (
  id uuid primary key default gen_random_uuid(),
  rule_set_name text not null unique,
  tax_year text not null,
  brackets jsonb not null,
  primary_rebate numeric(12,2) not null,
  secondary_rebate numeric(12,2) not null,
  tertiary_rebate numeric(12,2) not null,
  vat_threshold numeric(12,2) not null,
  vat_rate numeric(5,4) not null,
  effective_from date not null,
  effective_to date,
  created_at timestamptz not null default now()
);
alter table tax_rules enable row level security;
drop policy if exists "tax rules are public" on tax_rules;
create policy "tax rules are public" on tax_rules for select using (true);

-- ---------- waitlist_signups ----------
create table if not exists waitlist_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  name text,
  platform text,
  source text,
  invited_at timestamptz,
  created_at timestamptz not null default now()
);
alter table waitlist_signups enable row level security;
drop policy if exists "anon can join waitlist" on waitlist_signups;
create policy "anon can join waitlist" on waitlist_signups
  for insert to anon, authenticated with check (true);
-- No select/update/delete policies: service role only.

-- ---------- storage buckets ----------
insert into storage.buckets (id, name, public)
values ('invoice-pdfs','invoice-pdfs', false), ('receipts','receipts', false)
on conflict (id) do nothing;

drop policy if exists "own invoice pdfs" on storage.objects;
create policy "own invoice pdfs" on storage.objects
  for all using (bucket_id = 'invoice-pdfs' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'invoice-pdfs' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "own receipts" on storage.objects;
create policy "own receipts" on storage.objects
  for all using (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'receipts' and (storage.foldername(name))[1] = auth.uid()::text);

-- ---------- recalculation queue ----------
-- Recalculation is queued here; a database webhook (configure in the Supabase
-- dashboard: on INSERT into tax_recalc_queue → invoke calculate-tax) calls the
-- edge function. Keeps triggers fast and the pipeline auditable.
create table if not exists tax_recalc_queue (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  reason text not null,
  created_at timestamptz not null default now()
);
alter table tax_recalc_queue enable row level security;
-- service role only; no user policies.

create or replace function queue_tax_recalc() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_user uuid;
begin
  v_user := coalesce(new.user_id, old.user_id);
  if tg_table_name = 'invoices' then
    -- Only paid-status transitions affect the estimate.
    if tg_op = 'UPDATE' and new.status is distinct from old.status
       and (new.status = 'paid' or old.status = 'paid') then
      insert into tax_recalc_queue (user_id, reason) values (v_user, 'invoice_status');
    end if;
  else
    insert into tax_recalc_queue (user_id, reason) values (v_user, tg_table_name || '_' || lower(tg_op));
  end if;
  return coalesce(new, old);
end $$;

drop trigger if exists invoices_tax_recalc on invoices;
create trigger invoices_tax_recalc after update on invoices
  for each row execute function queue_tax_recalc();

drop trigger if exists expenses_tax_recalc on expenses;
create trigger expenses_tax_recalc after insert or update or delete on expenses
  for each row execute function queue_tax_recalc();

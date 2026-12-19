-- Rascunho inicial. Não aplicar em produção antes de revisar autenticação e RLS.
create table if not exists public.units (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  created_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique,
  name text not null,
  category text not null,
  price_cents integer not null check (price_cents >= 0),
  active boolean not null default true
);
create table if not exists public.sales (
  id uuid primary key,
  unit_id uuid not null references public.units(id),
  created_at timestamptz not null default now(),
  created_by uuid not null references auth.users(id),
  payment_method text not null check (payment_method in ('cash','pix','debit','credit')),
  total_cents bigint not null check (total_cents >= 0),
  fiscal_status text not null default 'pending' check (fiscal_status in ('pending','authorized','rejected','contingency','canceled')),
  idempotency_key uuid not null,
  unique (unit_id, idempotency_key)
);
create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id),
  product_id uuid not null references public.products(id),
  product_name text not null,
  quantity numeric(14,4) not null check (quantity > 0),
  unit_price_cents integer not null check (unit_price_cents >= 0),
  line_total_cents bigint not null check (line_total_cents >= 0)
);
-- Default deny through the public API until per-unit membership and policies are implemented.
alter table public.units enable row level security;
alter table public.products enable row level security;
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;

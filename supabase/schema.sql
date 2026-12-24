-- Run in Supabase SQL editor for durable report persistence.
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  owner_email text,
  private_company text,
  public_payload jsonb not null,
  is_public boolean not null default true
);
alter table public.reports enable row level security;
-- Public reports should be read only through a server-side route that selects public_payload.
-- Do not expose service-role credentials to the browser. Add authenticated owner policies before launch.
create index if not exists reports_created_at_idx on public.reports(created_at desc);

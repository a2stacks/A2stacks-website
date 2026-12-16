-- Supabase PostgreSQL schema for A2Stacks Technologies inquiry pipeline
create extension if not exists "pgcrypto";

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text default '',
  service text not null,
  budget text default 'Flexible / TBD',
  message text not null,
  source text not null default 'website',
  status text not null default 'new'
);

alter table public.inquiries enable row level security;

-- Only service_role (used by Vercel /api/inquiries) can read/write inquiries.
-- No anonymous public read/write policies are granted.
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);

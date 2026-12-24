-- ONYX HIMIT — Supabase setup
-- Run once: Supabase dashboard -> SQL Editor -> New query -> paste all -> Run

create table if not exists public.students (
  name text primary key,
  pass_hash text,
  reset_hash text,
  reset_exp timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  user_name text not null,
  msg text not null,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  name text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.students enable row level security;
alter table public.messages enable row level security;
alter table public.progress enable row level security;

-- The site is a static GitHub Pages app using the publishable (anon) key,
-- so these policies allow anon access. Passwords are stored only as
-- SHA-256 hashes, never plain text.
drop policy if exists "anon all students" on public.students;
create policy "anon all students" on public.students
  for all to anon using (true) with check (true);

drop policy if exists "anon all messages" on public.messages;
create policy "anon all messages" on public.messages
  for all to anon using (true) with check (true);

drop policy if exists "anon all progress" on public.progress;
create policy "anon all progress" on public.progress
  for all to anon using (true) with check (true);

-- Admin message pinning (run once if messages table already exists):
alter table public.messages add column if not exists pinned boolean not null default false;

-- HARDENING (2026-12-24): after initial setup, run supabase-hardening.sql once.
-- It replaces the open anon policies above with RPC-only access. Do not re-run
-- the open policies above after hardening.

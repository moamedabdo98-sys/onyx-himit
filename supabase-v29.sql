-- ONYX v29 (run ONCE: Supabase -> SQL Editor -> New query -> paste all -> Run)
-- Central: device-bound registration (max 2 accounts/device), presence
-- (online dots, PRIMARY ADMIN only), per-subject points ledger + leaderboard.
-- Existing students/messages/progress rows are not touched. Site works
-- locally before this runs; these features become central after it.

create table if not exists public.presence (
  name text primary key,
  device text,
  last_seen timestamptz not null default now()
);
alter table public.presence enable row level security;

create table if not exists public.device_accounts (
  device text not null,
  name text not null,
  created_at timestamptz not null default now(),
  primary key (device, name)
);
alter table public.device_accounts enable row level security;

create table if not exists public.points_ledger (
  id text primary key,
  name text not null,
  subject text not null,
  pts int not null,
  at timestamptz not null
);
alter table public.points_ledger enable row level security;
create index if not exists points_ledger_at_idx on public.points_ledger (at);
create index if not exists points_ledger_name_idx on public.points_ledger (name);

-- claim this account on this device; refuse a 3rd distinct account
create or replace function public.onyx_device_claim(p_name text, p_token text, p_device text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_student_ok(p_name, p_token) then
    return jsonb_build_object('status','auth');
  end if;
  if exists (select 1 from public.device_accounts where device = p_device and name = p_name) then
    return jsonb_build_object('status','ok');
  end if;
  select count(*) into n from public.device_accounts where device = p_device;
  if n >= 2 then return jsonb_build_object('status','limit'); end if;
  insert into public.device_accounts (device, name) values (p_device, p_name)
  on conflict do nothing;
  return jsonb_build_object('status','ok');
end $$;

create or replace function public.onyx_heartbeat(p_name text, p_aid text, p_token text, p_device text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token) or public.onyx_admin_ok(p_aid, p_token)) then
    return false;
  end if;
  insert into public.presence (name, device, last_seen)
  values (coalesce(nullif(trim(p_name),''), p_aid), p_device, now())
  on conflict (name) do update set device = excluded.device, last_seen = now();
  return true;
end $$;

-- online list: PRIMARY ADMIN (elsamahy) only
create or replace function public.onyx_presence_list(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', name, 'last_seen', last_seen))
                   from public.presence), '[]'::jsonb);
end $$;

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select e->>'id', p_name, e->>'subject',
         least(greatest((e->>'pts')::int, 0), 100000),
         to_timestamp(((e->>'t')::bigint) / 1000.0)
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do nothing;
  return true;
end $$;

create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc), '[]'::jsonb)
  from (
    select l.name as name, sum(l.pts)::int as pts,
           (select p.data->'big'->>'avatar' from public.progress p where p.name = l.name) as avatar
    from public.points_ledger l
    where l.at >= p_from and (p_subject = 'all' or l.subject = p_subject)
    group by l.name
    order by pts desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_device_claim(text,text,text) from public;
revoke execute on function public.onyx_heartbeat(text,text,text,text) from public;
revoke execute on function public.onyx_presence_list(text,text) from public;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
revoke execute on function public.onyx_leaderboard(text,timestamptz) from public;
grant execute on function public.onyx_device_claim(text,text,text) to anon, authenticated;
grant execute on function public.onyx_heartbeat(text,text,text,text) to anon, authenticated;
grant execute on function public.onyx_presence_list(text,text) to anon, authenticated;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;
grant execute on function public.onyx_leaderboard(text,timestamptz) to anon, authenticated;

revoke all on public.presence, public.device_accounts, public.points_ledger
  from anon, authenticated;

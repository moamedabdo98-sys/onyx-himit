-- ONYX v132 -- run this file ONCE in Supabase SQL Editor (includes v130,
-- v129, v120 and everything before). Edit 132: exam points are now per
-- correct question by difficulty -- easy 5, medium 10, hard 20 -- stored
-- as pts on each new exam record, so a bigger/harder exam earns more
-- than a small/easy one (Abouda's final rule, 2026-12-26 night; the
-- flat-250 idea was dropped before it ever went live). Exams taken
-- before edit 132 have no pts and keep their old flat 50, so no total,
-- star or baseline moves retroactively. Dated ledger deltas up to 1200
-- (one full 60-question hard exam, new d132- ids) are trusted in period
-- boards; d115- (<=60) rows keep working. Safe to re-run.
--
-- (v130 section, included below -- run the v132 file, not this part alone.
-- ONYX v130 -- run this file ONCE in Supabase SQL Editor (includes v129,
-- v120, v119, v118, v117, v116, v115, v114, v105 and everything before).
-- Edit 130: existing accounts count toward the 2-per-device limit.
-- v129 counted only accounts created in the last hour, so a device
-- that already had 2 old accounts could create 2 MORE (4 total).
-- Now the page sends this browser's known account list (p_known)
-- with the claim; the server seeds those existing names onto the
-- device code and counts them, and records the current account too.
-- Only a FRESH account (created in the last hour) is ever refused,
-- and only when the device already holds 2 other accounts; logging
-- in with an existing account is never blocked on any phone.
-- Accounts/progress/points are NOT touched. Safe to re-run.
--
-- (v129 section, included below -- run the v130 file, not this part alone.
-- Edit 129: unique device code. The old device "fingerprint" was
-- computed from phone model + browser + screen, so all phones of the
-- same model shared one fingerprint and the max-2-accounts limit
-- became 2 accounts per MODEL for the whole cohort -- a student with
-- a single account was refused on her own phone. The site now gives
-- each device/browser its own random code (dev2-<32 hex>, kept in
-- localStorage + cookie). This file: (1) deletes the old model
-- fingerprints from device_accounts (accounts/progress/points are
-- NOT touched -- those rows only ever blocked people), (2) claim only
-- counts for an account created in the last hour, so logging in with
-- an existing account is never blocked and never consumes a slot,
-- (3) old-format device values are ignored (never limit, never
-- stored), so even a not-yet-updated page cannot be kicked.
-- Safe to re-run: dev2 claims are preserved on re-run.
--
-- (v120 section, included below -- run the v130 file, not this part alone.
-- ONYX v120 -- run this file ONCE in Supabase SQL Editor (includes v119,
-- v118, v117, v116, v115, v114, v105 and everything before it). Edit 120:
-- admin daily-board by date. In the admin panel Abouda picks a date
-- (e.g. 2026-12-24) and sees that day's daily leaderboard, admins only
-- (onyx_daily_board checks the admin token server-side). From
-- 2026-12-26 on it is exact by construction: baseline(next Cairo
-- midnight) minus baseline(that midnight), frozen into a new
-- daily_board archive table (lazily on view + daily pg_cron), so a past
-- day can never be rewritten by later merges. 2026-12-24/25 predate the
-- baseline table and are reconstructed once from the progress ledgers
-- with the v116 genuine-chain test, anchored so 24th + 25th equals each
-- account's exact total through the 25th (its 2026-12-26 midnight
-- baseline): nothing lost, nothing invented. Totals/progress/stars
-- untouched. Safe to re-run.
--
-- (v119 section, included below -- run the v120 file, not this part alone.
-- ONYX v119 -- run this file ONCE in Supabase SQL Editor (includes v118,
-- v117, v116, v115, v114, v105 and everything before it). Edit 119: three
-- more of yesterday's printed-leaderboard totals Abouda sent as screenshots
-- (ranks 11/15/16, accounts that had not come online today) join today's
-- 2026-12-26 midnight-baseline seed, so their yesterday points are never
-- counted as today's and never erased: Youseef 60, Naglaa 20, and
-- Shahoda (exact account name with the heart) 20. Their daily today =
-- total now minus that baseline (0 until they solve again). Everything
-- else is exactly v118. Totals/progress/stars untouched. Safe to re-run.
--
-- (v118 section, included below -- run the v119 file, not this part alone.
-- ONYX v118 -- run this file ONCE in Supabase SQL Editor (includes v117,
-- v116, v115, v114, v105 and everything before it). Edit 118: the daily
-- leaderboard is now EXACT by construction, the way Abouda asked for it
-- on 2026-12-26: today's points = the account's total now MINUS its
-- total at Cairo midnight. A new points_baseline table stores that
-- midnight total per account per subject; onyx_leaderboard subtracts it.
-- The baseline is captured lazily (first leaderboard view / points sync
-- of the day, plus an hourly pg_cron job when available) as
-- computed-total minus trusted dated ledger rows since midnight, so
-- points earned after midnight but before the first capture are NOT
-- lost, and yesterday can never leak into today again -- no chain
-- guessing, no zeroing. Weekly/monthly use the same baseline at their
-- period start from now on (periods that started before 2026-12-26 keep
-- the v117 calculation). One-time seed for TODAY (2026-12-26): the
-- top-10 totals from yesterday's printed leaderboard PDF Abouda sent
-- (El-Samahy 2030, Mazen 1440, Ziad 1410, Hassan 390, Mohamed Smeida
-- 260, Taher 110, Aya 90, Kyrillos 70, Abdalrhman 50, Abdelrahman 40)
-- become their midnight baselines, so their daily = total - yesterday
-- exactly (Mazen 3380-1440=1940, Taher 2050-110=1940, Mohamed 390,
-- Aya 20, the rest 0 at seed time, growing with new solving). Every
-- other account's baseline today = total - its current genuine daily,
-- so nobody else's daily figure changes. Totals/progress/stars are
-- untouched. Safe to re-run.
--
-- (v117 section, included below -- run the v118 file, not this part alone.
-- ONYX v117 (includes v116,
-- v115, v114, v105 and everything before it). Edit 117: weekly/monthly
-- leaderboards showed 0 (or far under the real total) for accounts whose
-- points sit in the epoch baseline -- seed82/adj82 plugs and pre-115 rows
-- the v116 restore could not date (checked live 2026-12-26: El-Samahy
-- weekly/monthly 0 of 2030, Taher 360 of 2050, Mazen 2830 of 3380).
-- Every point on the site was earned after launch (2026-12-24), inside
-- the current week and month, so onyx_leaderboard now adds the undated
-- remainder (computed total minus all dated rows) to any period that
-- starts at or before launch. Daily periods after launch day are
-- untouched -- yesterday still never leaks into today -- and next week /
-- next month start after launch, so the baseline falls out by itself.
-- Totals/progress/stars untouched. Safe to re-run.
--
-- ONYX v116 -- run this file ONCE in Supabase SQL Editor (includes v115,
-- v114, v105 and everything before it). Edit 116: edit 115 was too blunt.
-- It zeroed EVERY pre-115 dated row, including GENUINE points earned after
-- Cairo midnight on 2026-12-26 (e.g. Mazen earned 1000+ that night), so
-- the daily board showed 0 for everyone. The original timestamps were NOT
-- destroyed on the server: they still live in each account's progress
-- ledger (progress.data / admin_progress.data -> big -> ledger), because
-- the v115 SQL only re-dated the points_ledger table. This file tells
-- genuine earning apart from the merge leak and restores ONLY the genuine
-- rows, with their original timestamps:
--   * Genuine earning = a CONTINUOUS chain of small delta entries
--     (id d-<subject>-<from>-<to>-<day>, each step <= 60 pts, each entry's
--     "from" equals the previous entry's "to") spread over real time.
--   * The leak = merge jumps: one big step, or a burst of chunks landing
--     within seconds when a device opens and pulls server progress
--     (hundreds/thousands of points per minute -- impossible to earn).
-- A run of chained entries is restored when it has >= 3 entries and its
-- earning rate is human (<= 60 pts instantly, then <= 150 pts/minute), or when
-- a short run starts exactly at the account's recorded pre-period total.
-- Daily-challenge bonus rows (bonus-daily-<day>, paid once per day by
-- construction, <= 50 pts) are restored as genuine. Everything else stays
-- epoch. All-time totals/progress/stars are untouched. Safe to re-run:
-- restored rows keep their timestamps and re-running changes nothing.
-- The site client (edit 116) also stops zeroing pre-115 timestamps on
-- devices, and progress merge now prefers a ledger copy that still has
-- its original timestamp over a zeroed copy.
--
-- ONYX v115 -- run this file ONCE in Supabase SQL Editor (includes v114,
-- v105, v97, v94, v82 and everything before it). Edit 115: the daily
-- leaderboard leak was NOT fully fixed by v114 for all accounts --
-- v114 only re-dated single delta rows over 120 pts, but the leak also
-- arrived in chunks of 120 or less (checked live 2026-12-26: Taher
-- 1860 daily, Mazen 1080, others daily = their whole total, while
-- El-Samahy was already 0). Yesterday's points must never be added to
-- today's. Because pre-115 dated rows cannot be told apart from genuine
-- earning, this file restarts the PERIOD boards clean for EVERY account:
-- all pre-115 dated delta/bonus rows are re-dated to epoch, so daily /
-- weekly / monthly count only points earned from edit 115 onward.
-- All-time totals, progress, stars and accounts are untouched.
-- The site client (edit 115) measures merge jumps (server pull / other
-- device) and never dates them today, caps a dated tick at 60 pts, and
-- writes new dated rows as d115-/bonus115-; the sync functions below
-- force epoch for any old-format dated row an old client still sends.
-- Safe to re-run; no students/progress are deleted.
--
-- ONYX v114 -- run this file ONCE in Supabase SQL Editor (includes v105,
-- v97, v94, v82 and everything before it). Edit 114: daily leaderboard
-- still showed historical totals as today's points (e.g. 2030) even after
-- v105. Cause: when the site opens, the ledger snapshot starts from the
-- device copy, then progress pulled/merged from the server makes the
-- subject total jump by the whole historical amount in one tick, and
-- that jump was recorded as a delta dated TODAY. Fix at the end of this
-- file: merge-jump delta rows (pts > 120 in one entry -- impossible to
-- earn in one 4-second tick) are re-dated to epoch so they never count
-- in daily/weekly/monthly, and points sync forces such entries to epoch
-- even from older clients. The site client (edit 114) also stops
-- creating them. Safe to re-run; no students/progress are deleted.
--
-- ONYX v105 -- run this file ONCE in Supabase SQL Editor (includes v97, v94,
-- v82 and everything before it). Edit 105: admin panel split into
-- students / visitors -- onyx_admin_data now also returns each account's
-- type (progress big.accountType; old accounts without a type = student).
-- Edit 97 presence + edit 94 seed fix included (see end).
-- exceed the real total (side menu 930 vs daily leaderboard 1820 bug:
-- every device seeded the same historical points under different ids and
-- the ledger summed them all). Also: admins sync their points ledger,
-- negative ledger deltas (un-mark/reset) net out, duplicate historical
-- seed rows are removed (the remainder formula rebuilds them once).
-- Safe to re-run. Existing students/messages/progress are not deleted.

-- ONYX v75 FIXED 2026-12-25 -- safe to RE-RUN over the first v75.
-- ONYX v75 -- run this file ONCE in Supabase SQL Editor (includes v74 and
-- everything before it). Edit 75: room settings (creator/primary admin
-- change room avatar + remove members; removed members cannot rejoin).
-- ONYX v75 (run ONCE: Supabase -> SQL Editor -> New query -> paste all -> Run)
-- Edit 64 (seen indicator) + edit 61 (reply/quote) on top of
-- v57/v55/v49 (includes everything before it). The quoted snapshot is
-- re-derived on the server from the quoted message id inside the SAME
-- conversation, so a quote cannot be forged or pulled from another chat.
-- ONE run replaces supabase-v57.sql and all earlier files -- do not run
-- those separately. Safe to re-run (create-or-replace / if-not-exists).
-- Prerequisite: supabase-hardening.sql already ran (2026-12-24).
-- Existing students/messages/progress rows are not deleted or reset.

-- ===================== v29 contents (verbatim) =====================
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

-- online list: PRIMARY ADMIN (elsamahy) + Elhalwany (edit 97, presence only)
create or replace function public.onyx_presence_list(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_aid not in ('elsamahy','elhalawany') or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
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


-- ===================== v31: merged progress =====================

create table if not exists public.progress (
  name text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;

create table if not exists public.admin_progress (
  aid text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.admin_progress enable row level security;

-- Union-merge two progress blobs. New wins per key; nothing is dropped
-- unless the client explicitly asked to shrink (reset button).
create or replace function public.onyx_merge_progress(p_old jsonb, p_new jsonb)
returns jsonb language plpgsql immutable set search_path = public, extensions as $$
declare
  o jsonb := case when jsonb_typeof(p_old) = 'object' then p_old else '{}'::jsonb end;
  n jsonb := case when jsonb_typeof(p_new) = 'object' then p_new else '{}'::jsonb end;
  r jsonb; k text; v jsonb; ob jsonb; nb jsonb; big jsonb;
begin
  if n->'__allowShrink' = 'true'::jsonb then
    return n - '__allowShrink';
  end if;
  n := n - '__allowShrink';
  r := o || n;
  foreach k in array array['ans','done','pick'] loop
    r := jsonb_set(r, array[k],
      coalesce(case when jsonb_typeof(o->k) = 'object' then o->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->k) = 'object' then n->k end, '{}'::jsonb));
  end loop;
  -- pos: union, newer "at" wins per key
  v := coalesce(case when jsonb_typeof(o->'pos') = 'object' then o->'pos' end, '{}'::jsonb);
  for k, big in select key, value from jsonb_each(
      coalesce(case when jsonb_typeof(n->'pos') = 'object' then n->'pos' end, '{}'::jsonb)) loop
    if not (v ? k)
       or coalesce(case when big->>'at' ~ '^[0-9]+$' then (big->>'at')::bigint end, 0)
          >= coalesce(case when (v->k)->>'at' ~ '^[0-9]+$'
                            then ((v->k)->>'at')::bigint end, 0) then
      v := jsonb_set(v, array[k], big);
    end if;
  end loop;
  r := jsonb_set(r, array['pos'], v);
  -- exams: union by subject|at|score|total, new copy wins
  select coalesce(jsonb_agg(e order by e->>'subject', e->>'at'), '[]'::jsonb) into v
  from (select distinct on (key) e from (
          select 1 as src, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','') as key
          from jsonb_array_elements(
            case when jsonb_typeof(o->'exams') = 'array' then o->'exams' else '[]'::jsonb end) e
          union all
          select 2, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','')
          from jsonb_array_elements(
            case when jsonb_typeof(n->'exams') = 'array' then n->'exams' else '[]'::jsonb end) e
        ) s order by key, src desc) t;
  r := jsonb_set(r, array['exams'], v);
  -- examWrong: union per subject; lastExamQ: shallow union
  v := '{}'::jsonb;
  for k in select distinct key from (
      select key from jsonb_each(coalesce(case when jsonb_typeof(o->'examWrong') = 'object'
        then o->'examWrong' end, '{}'::jsonb))
      union
      select key from jsonb_each(coalesce(case when jsonb_typeof(n->'examWrong') = 'object'
        then n->'examWrong' end, '{}'::jsonb))) s loop
    v := jsonb_set(v, array[k], coalesce((
      select jsonb_agg(distinct x) from (
        select x from jsonb_array_elements(
          case when jsonb_typeof((o->'examWrong')->k) = 'array'
               then (o->'examWrong')->k else '[]'::jsonb end) x
        union
        select x from jsonb_array_elements(
          case when jsonb_typeof((n->'examWrong')->k) = 'array'
               then (n->'examWrong')->k else '[]'::jsonb end) x) u), '[]'::jsonb));
  end loop;
  if v <> '{}'::jsonb then r := jsonb_set(r, array['examWrong'], v); end if;
  if o ? 'lastExamQ' or n ? 'lastExamQ' then
    r := jsonb_set(r, array['lastExamQ'],
      coalesce(case when jsonb_typeof(o->'lastExamQ') = 'object' then o->'lastExamQ' end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->'lastExamQ') = 'object' then n->'lastExamQ' end, '{}'::jsonb));
  end if;
  -- big: shallow union + sub-unions, bonus keeps the max
  ob := coalesce(case when jsonb_typeof(o->'big') = 'object' then o->'big' end, '{}'::jsonb);
  nb := coalesce(case when jsonb_typeof(n->'big') = 'object' then n->'big' end, '{}'::jsonb);
  big := ob || nb;
  foreach k in array array['notes','flashKnown'] loop
    big := jsonb_set(big, array[k],
      coalesce(case when jsonb_typeof(ob->k) = 'object' then ob->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(nb->k) = 'object' then nb->k end, '{}'::jsonb));
  end loop;
  select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into v from (
    select x from jsonb_array_elements(
      case when jsonb_typeof(ob->'days') = 'array' then ob->'days' else '[]'::jsonb end) x
    union
    select x from jsonb_array_elements(
      case when jsonb_typeof(nb->'days') = 'array' then nb->'days' else '[]'::jsonb end) x) u;
  big := jsonb_set(big, array['days'], v);
  foreach k in array array['ledger','rooms','challenges'] loop
    select coalesce(jsonb_agg(e), '[]'::jsonb) into v
    from (select distinct on (key) e from (
            select 1 as src, e, coalesce(e->>'id', e::text) as key
            from jsonb_array_elements(
              case when jsonb_typeof(ob->k) = 'array' then ob->k else '[]'::jsonb end) e
            union all
            select 2, e, coalesce(e->>'id', e::text)
            from jsonb_array_elements(
              case when jsonb_typeof(nb->k) = 'array' then nb->k else '[]'::jsonb end) e
          ) s order by key, src desc) t;
    big := jsonb_set(big, array[k], v);
  end loop;
  big := jsonb_set(big, array['bonus'], to_jsonb(greatest(
    coalesce(case when ob->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (ob->>'bonus')::numeric end, 0),
    coalesce(case when nb->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (nb->>'bonus')::numeric end, 0))));
  r := jsonb_set(r, array['big'], big);
  return r;
end $$;

-- Student save: merge with the stored row, return the merged progress.
-- (Return type changes boolean -> jsonb, so drop the old function first.)
drop function if exists public.onyx_save_progress(text, text, jsonb);
create function public.onyx_save_progress(p_name text, p_token text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare merged jsonb;
begin
  if not public.onyx_student_ok(p_name, p_token) then return null; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object'
     or pg_column_size(p_data) > 500000 then return null; end if;
  insert into public.progress (name, data, updated_at)
  values (p_name, p_data - '__allowShrink', now())
  on conflict (name) do update
    set data = public.onyx_merge_progress(public.progress.data, p_data),
        updated_at = now()
  returning data into merged;
  return merged;
end $$;

-- Admin progress: same merge, keyed by admin id, admin token required.
create or replace function public.onyx_admin_save_progress(p_aid text, p_token text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare merged jsonb;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object'
     or pg_column_size(p_data) > 500000 then return null; end if;
  insert into public.admin_progress (aid, data, updated_at)
  values (p_aid, p_data - '__allowShrink', now())
  on conflict (aid) do update
    set data = public.onyx_merge_progress(public.admin_progress.data, p_data),
        updated_at = now()
  returning data into merged;
  return merged;
end $$;

create or replace function public.onyx_admin_progress(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return coalesce((select data from public.admin_progress where aid = p_aid), '{}'::jsonb);
end $$;

-- Counts for the PRIMARY ADMIN only: verify admin + student restores.
create or replace function public.onyx_admin_progress_counts(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return jsonb_build_object(
    'admins', coalesce((select jsonb_agg(jsonb_build_object(
        'aid', aid,
        'ans', (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'ans') = 'object' then data->'ans' else '{}'::jsonb end)),
        'done', (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'done') = 'object' then data->'done' else '{}'::jsonb end)),
        'pick', (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'pick') = 'object' then data->'pick' else '{}'::jsonb end)),
        'exams', case when jsonb_typeof(data->'exams') = 'array'
                      then jsonb_array_length(data->'exams') else 0 end,
        'updated_at', updated_at) order by aid)
      from public.admin_progress), '[]'::jsonb),
    'students_top', coalesce((select jsonb_agg(row_to_json(t)::jsonb) from (
        select name,
          (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'ans') = 'object' then data->'ans' else '{}'::jsonb end)) as ans,
          (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'done') = 'object' then data->'done' else '{}'::jsonb end)) as done,
          (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'pick') = 'object' then data->'pick' else '{}'::jsonb end)) as pick,
          updated_at
        from public.progress
        order by ans desc limit 50) t), '[]'::jsonb));
end $$;

revoke execute on function public.onyx_merge_progress(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.onyx_save_progress(text, text, jsonb) from public;
revoke execute on function public.onyx_admin_save_progress(text, text, jsonb) from public;
revoke execute on function public.onyx_admin_progress(text, text) from public;
revoke execute on function public.onyx_admin_progress_counts(text, text) from public;
grant execute on function public.onyx_save_progress(text, text, jsonb) to anon, authenticated;
grant execute on function public.onyx_admin_save_progress(text, text, jsonb) to anon, authenticated;
grant execute on function public.onyx_admin_progress(text, text) to anon, authenticated;
grant execute on function public.onyx_admin_progress_counts(text, text) to anon, authenticated;

revoke all on public.progress, public.admin_progress from anon, authenticated;

-- ===================== v32: multi-device sync =====================

create table if not exists public.student_sessions (
  name text not null,
  token_hash text not null,
  exp timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (name, token_hash)
);
alter table public.student_sessions enable row level security;

create table if not exists public.admin_sessions (
  aid text not null,
  token_hash text not null,
  exp timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (aid, token_hash)
);
alter table public.admin_sessions enable row level security;

-- A token is valid if it is the legacy single session OR any live
-- per-device session, so phone + laptop stay logged in together.
create or replace function public.onyx_student_ok(p_name text, p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as
$$ select coalesce((select session_hash = public.onyx_sha(p_token) and session_exp > now()
                    from public.students where name = p_name), false)
        or exists (select 1 from public.student_sessions
                   where name = p_name and token_hash = public.onyx_sha(p_token)
                     and exp > now()) $$;

create or replace function public.onyx_admin_ok(p_aid text, p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as
$$ select coalesce((select session_hash = public.onyx_sha(p_token) and session_exp > now()
                    from public.admins where id = p_aid), false)
        or exists (select 1 from public.admin_sessions
                   where aid = p_aid and token_hash = public.onyx_sha(p_token)
                     and exp > now()) $$;

-- Login: same contract as hardening, but adds a device session instead of
-- invalidating the other devices. Still returns server progress so the
-- client merges it BEFORE first render, then pushes the union back.
create or replace function public.onyx_login(p_name text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.students%rowtype; tok text; prog jsonb;
begin
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_password is null or length(p_password) < 6 then
    return jsonb_build_object('status','invalid');
  end if;
  insert into public.students (name, pass_hash)
  values (p_name, public.onyx_sha(p_password))
  on conflict (name) do nothing;
  select * into r from public.students where name = p_name;
  if r.pass_hash is null then return jsonb_build_object('status','cancelled'); end if;
  if r.pass_hash <> public.onyx_sha(p_password) then
    return jsonb_build_object('status','wrong');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.students
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where name = p_name;
  delete from public.student_sessions where name = p_name and exp <= now();
  insert into public.student_sessions (name, token_hash, exp)
  values (p_name, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  select data into prog from public.progress where name = p_name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog);
end $$;

create or replace function public.onyx_admin_login(p_aid text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.admins%rowtype; tok text;
begin
  select * into r from public.admins where id = p_aid;
  if not found or r.pass_hash <> public.onyx_sha('onyx-admin:' || p_aid || ':' || coalesce(p_password,'')) then
    return jsonb_build_object('status','wrong');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.admins
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where id = p_aid;
  delete from public.admin_sessions where aid = p_aid and exp <= now();
  insert into public.admin_sessions (aid, token_hash, exp)
  values (p_aid, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  return jsonb_build_object('status','ok','token',tok);
end $$;

-- Student pull outside login (startup / focus / periodic sync).
create or replace function public.onyx_get_progress(p_name text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return null; end if;
  return coalesce((select data from public.progress where name = p_name), '{}'::jsonb);
end $$;

-- Recovery / admin reset must kill EVERY device session (as hardening did
-- for the single session), now including the per-device ones.
create or replace function public.onyx_recover(p_name text, p_code text, p_new_password text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if p_new_password is null or length(p_new_password) < 6 then return false; end if;
  update public.students
     set pass_hash = public.onyx_sha(p_new_password),
         reset_hash = null, reset_exp = null, session_hash = null, session_exp = null
   where name = p_name
     and reset_hash = public.onyx_sha('onyx-reset:' || p_name || ':' || p_code)
     and reset_exp > now();
  get diagnostics n = row_count;
  if n > 0 then delete from public.student_sessions where name = p_name; end if;
  return n > 0;
end $$;

create or replace function public.onyx_admin_issue_reset(p_aid text, p_token text, p_name text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare code text; n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  code := lpad(floor(random() * 1000000)::int::text, 6, '0');
  update public.students
     set pass_hash = null,
         reset_hash = public.onyx_sha('onyx-reset:' || p_name || ':' || code),
         reset_exp = now() + interval '48 hours',
         session_hash = null, session_exp = null
   where name = p_name;
  get diagnostics n = row_count;
  if n = 0 then return null; end if;
  delete from public.student_sessions where name = p_name;
  return code;
end $$;

create or replace function public.onyx_admin_reset_user(p_aid text, p_token text, p_name text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  delete from public.progress where name = p_name;
  delete from public.student_sessions where name = p_name;
  delete from public.students where name = p_name;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke execute on function public.onyx_login(text, text) from public;
revoke execute on function public.onyx_admin_login(text, text) from public;
revoke execute on function public.onyx_get_progress(text, text) from public;
revoke execute on function public.onyx_recover(text, text, text) from public;
revoke execute on function public.onyx_admin_issue_reset(text, text, text) from public;
revoke execute on function public.onyx_admin_reset_user(text, text, text) from public;
grant execute on function public.onyx_login(text, text) to anon, authenticated;
grant execute on function public.onyx_admin_login(text, text) to anon, authenticated;
grant execute on function public.onyx_get_progress(text, text) to anon, authenticated;
grant execute on function public.onyx_recover(text, text, text) to anon, authenticated;
grant execute on function public.onyx_admin_issue_reset(text, text, text) to anon, authenticated;
grant execute on function public.onyx_admin_reset_user(text, text, text) to anon, authenticated;

revoke all on public.student_sessions, public.admin_sessions from anon, authenticated;

-- ===================== v33: rooms leaderboard (average) =====================

create table if not exists public.rooms (
  code text primary key,
  name text not null,
  created_at timestamptz not null default now()
);
alter table public.rooms enable row level security;

create table if not exists public.room_members (
  code text not null references public.rooms(code) on delete cascade,
  name text not null,
  joined_at timestamptz not null default now(),
  primary key (code, name)
);
alter table public.room_members enable row level security;

-- Same points formula as the client: right*10 + done*20 + exams*50 + bonus.
create or replace function public.onyx_progress_points(p_data jsonb)
returns int language sql immutable set search_path = public, extensions as $$
  select coalesce((select count(*)::int * 10 from jsonb_each(
            case when jsonb_typeof(p_data->'ans') = 'object' then p_data->'ans'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb), 0)
       + coalesce((select count(*)::int * 20 from jsonb_each(
            case when jsonb_typeof(p_data->'done') = 'object' then p_data->'done'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb), 0)
       + case when jsonb_typeof(p_data->'exams') = 'array'
              then jsonb_array_length(p_data->'exams') * 50 else 0 end
       + coalesce(case when p_data->'big'->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                       then (p_data->'big'->>'bonus')::numeric end, 0)::int
$$;

create or replace function public.onyx_member_points(p_name text)
returns int language sql stable security definer set search_path = public, extensions as $$
  select coalesce(
    (select public.onyx_progress_points(data) from public.progress where name = p_name),
    (select public.onyx_progress_points(data) from public.admin_progress
      where aid = case lower(trim(p_name))
        when 'السماحي' then 'elsamahy' when 'elsamahy' then 'elsamahy'
        when 'el-samahy' then 'elsamahy' when 'el samahy' then 'elsamahy'
        when 'eng el-samahy' then 'elsamahy'
        when 'ياسمين' then 'yassmen' when 'ياسمين عطية' then 'yassmen'
        when 'yassmen' then 'yassmen' when 'yassmen atiya' then 'yassmen'
        when 'الحلواني' then 'elhalawany' when 'elhalawany' then 'elhalawany'
        when 'el-halawany' then 'elhalawany' when 'el halawany' then 'elhalawany'
        when 'eng el-halawany' then 'elhalawany'
        else '' end),
    0)
$$;

-- Create/join a room centrally. Student or admin token; the room code is
-- derived from the room name by the client, first name for a code wins.
create or replace function public.onyx_room_join(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return false;
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return false;
  end if;
  insert into public.rooms (code, name) values (p_code, trim(p_room_name))
  on conflict (code) do nothing;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return true;
end $$;

-- Ranking by average member points; member count + total shown alongside.
create or replace function public.onyx_rooms_leaderboard()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.average desc, t.total desc),
                  '[]'::jsonb)
  from (
    select r.code as code, r.name as name,
           count(m.name)::int as member_count,
           coalesce(jsonb_agg(m.name order by m.name), '[]'::jsonb) as members,
           coalesce(sum(public.onyx_member_points(m.name)), 0)::int as total,
           round(coalesce(sum(public.onyx_member_points(m.name)), 0)::numeric
                 / greatest(count(m.name), 1), 1) as average
    from public.rooms r
    join public.room_members m on m.code = r.code
    group by r.code, r.name
    order by average desc, total desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_progress_points(jsonb) from public, anon, authenticated;
revoke execute on function public.onyx_member_points(text) from public, anon, authenticated;
revoke execute on function public.onyx_room_join(text, text, text, text, text) from public;
revoke execute on function public.onyx_rooms_leaderboard() from public;
grant execute on function public.onyx_room_join(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_rooms_leaderboard() to anon, authenticated;

revoke all on public.rooms, public.room_members from anon, authenticated;

-- ===================== v35: leaderboard counts historical points =====================
-- Edit 35: the old onyx_leaderboard only summed points_ledger rows, so points
-- earned before the ledger existed (or by admins, who never wrote ledger
-- rows) showed 0, and students without ledger rows were missing entirely.
-- Now every student + admin appears, and the unrecorded remainder
-- (computed total from progress - recorded ledger total) counts in the
-- current period. Test/internal names are hidden. Safe to run over v33;
-- includes everything above, so run this file instead of v33.

create or replace function public.onyx_subject_points(p_data jsonb, p_subject text)
returns int language sql immutable set search_path = public, extensions as $$
  select coalesce((select count(*)::int * 10 from jsonb_each(
            case when jsonb_typeof(p_data->'ans') = 'object' then p_data->'ans'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb and key like p_subject || 'q%'), 0)
       + coalesce((select count(*)::int * 20 from jsonb_each(
            case when jsonb_typeof(p_data->'done') = 'object' then p_data->'done'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb
            and key ~ ('^' || p_subject || '[0-9]+$')), 0)
       + case when jsonb_typeof(p_data->'exams') = 'array'
              then (select count(*)::int * 50
                    from jsonb_array_elements(p_data->'exams') e
                    where e->>'subject' = p_subject)
              else 0 end
$$;

create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           (coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0))::int as pts,
           a.avatar as avatar
    from (
      select p.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(p.data)
                  else public.onyx_subject_points(p.data, p_subject) end as computed,
             p.data->'big'->>'avatar' as avatar
      from public.progress p
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where (at >= p_from or id like 'seed-%')
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, a.name
    limit 100
  ) t
$$;

revoke execute on function public.onyx_subject_points(jsonb, text) from public, anon, authenticated;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== Edit 37: leaderboard includes ALL registered =====================
-- Diagnosis 2026-12-25: 60 students registered but central leaderboard
-- returned [] -- v35 SQL had not been run (only v33), and the v33 function
-- summed points_ledger only, which was empty. Even v35 only iterated the
-- progress table, so a registered student whose progress row had not been
-- created yet was invisible. Now: every registered student (students table)
-- LEFT JOIN progress, plus admins; points computed from progress (correct
-- answers/done lectures/exams/bonus) with unrecorded remainder in current
-- period; solved = answered-question count so solvers are visible even
-- before any ledger row exists. Run THIS file once instead of v35/v33.

create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           (coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0))::int as pts,
           a.solved as solved,
           a.avatar as avatar
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where (at >= p_from or id like 'seed-%')
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;

revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== Edit 38: strictly unique username =====================
-- Username is the account identity for recovery/reset codes, rooms and
-- leaderboard, so duplicates must be impossible -- including look-alikes:
-- different case, extra spaces, Arabic hamza/taa-marbuta/alef-maqsura
-- variants, diacritics and tatweel all count as the SAME name.
-- Registration with a taken name is rejected ('duplicate' / 'exists'),
-- never creates a second account. Recovery and admin reset-code issuing
-- resolve the account by the same normalised name, so the code always
-- lands on the one unique account. Run THIS file once instead of v37.

create or replace function public.onyx_norm_name(p text) returns text
language sql immutable set search_path = public, extensions as $$
  select regexp_replace(
           translate(lower(trim(coalesce(p,''))),
                     'أإآةىؤئـًٌٍَُِّْٰ',
                     'اااهيوي'),
           '\s+', ' ', 'g')
$$;

-- Hard guarantee where possible: unique index on normalised name.
-- If legacy look-alike duplicates already exist this is skipped (login
-- below still rejects new duplicates) instead of failing the whole file.
do $$ begin
  create unique index if not exists students_norm_name_uidx
    on public.students (public.onyx_norm_name(name));
exception when others then
  raise notice 'norm unique index skipped (legacy duplicates?): %', sqlerrm;
end $$;

create or replace function public.onyx_login(p_name text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.students%rowtype; tok text; prog jsonb; v_name text; v_created boolean := false;
begin
  v_name := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
  if length(v_name) = 0 or length(v_name) > 80
     or p_password is null or length(p_password) < 6 then
    return jsonb_build_object('status','invalid');
  end if;
  -- one unique account per normalised name
  select * into r from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(v_name)
   order by (name = v_name) desc limit 1;
  if not found then
    begin
      insert into public.students (name, pass_hash)
      values (v_name, public.onyx_sha(p_password));
    exception when unique_violation then
      return jsonb_build_object('status','duplicate');
    end;
    v_created := true;
    select * into r from public.students where name = v_name;
  elsif r.name <> v_name then
    -- look-alike of an existing account: never a second registration
    return jsonb_build_object('status','duplicate','name',r.name);
  end if;
  if r.pass_hash is null then return jsonb_build_object('status','cancelled'); end if;
  if r.pass_hash <> public.onyx_sha(p_password) then
    return jsonb_build_object('status','exists');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.students
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where name = r.name;
  delete from public.student_sessions where name = r.name and exp <= now();
  insert into public.student_sessions (name, token_hash, exp)
  values (r.name, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  select data into prog from public.progress where name = r.name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog,'name',r.name,'created',v_created);
end $$;

-- Recovery: resolve the unique account by normalised name; reset hash is
-- checked against the stored exact name.
create or replace function public.onyx_recover(p_name text, p_code text, p_new_password text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_name text;
begin
  if p_new_password is null or length(p_new_password) < 6 then return false; end if;
  select name into v_name from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(p_name) limit 1;
  if v_name is null then return false; end if;
  update public.students
     set pass_hash = public.onyx_sha(p_new_password),
         reset_hash = null, reset_exp = null, session_hash = null, session_exp = null
   where name = v_name
     and reset_hash = public.onyx_sha('onyx-reset:' || v_name || ':' || p_code)
     and reset_exp > now();
  get diagnostics n = row_count;
  if n > 0 then delete from public.student_sessions where name = v_name; end if;
  return n > 0;
end $$;

-- Admin issuing a reset code: same normalised resolution, code bound to
-- the stored exact unique name.
create or replace function public.onyx_admin_issue_reset(p_aid text, p_token text, p_name text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare code text; n int; v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select name into v_name from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(p_name) limit 1;
  if v_name is null then return null; end if;
  code := lpad(floor(random() * 1000000)::int::text, 6, '0');
  update public.students
     set pass_hash = null,
         reset_hash = public.onyx_sha('onyx-reset:' || v_name || ':' || code),
         reset_exp = now() + interval '48 hours',
         session_hash = null, session_exp = null
   where name = v_name;
  get diagnostics n = row_count;
  if n = 0 then return null; end if;
  delete from public.student_sessions where name = v_name;
  return code;
end $$;

revoke execute on function public.onyx_norm_name(text) from public, anon, authenticated;

-- ===================== Edit 41: auto-register local accounts on open =====================
-- Local-only accounts (created while the server did not answer, e.g.
-- كيرلس هاني) never appeared in the admin panel: on open the student is
-- already logged in locally with no central token, and registration only
-- happened on a fresh manual login. The device stores only the SHA-256
-- password hash (onyx_users) -- the same value stored here as pass_hash --
-- so this RPC registers/claims the account by that hash, with the same
-- normalised-unique-name rules as onyx_login, and issues a session token.
-- Knowing the hash is equivalent to knowing the stored credential; hashes
-- are never exposed by any RPC. Run THIS file once instead of v38.
create or replace function public.onyx_register_local(p_name text, p_pass_hash text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.students%rowtype; tok text; prog jsonb; v_name text;
begin
  v_name := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
  if length(v_name) = 0 or length(v_name) > 80
     or p_pass_hash is null or p_pass_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status','invalid');
  end if;
  select * into r from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(v_name)
   order by (name = v_name) desc limit 1;
  if not found then
    begin
      insert into public.students (name, pass_hash) values (v_name, p_pass_hash);
    exception when unique_violation then
      return jsonb_build_object('status','duplicate');
    end;
    select * into r from public.students where name = v_name;
  elsif r.name <> v_name then
    return jsonb_build_object('status','duplicate','name',r.name);
  end if;
  if r.pass_hash is null then return jsonb_build_object('status','cancelled'); end if;
  if r.pass_hash <> p_pass_hash then
    return jsonb_build_object('status','exists');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.students
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where name = r.name;
  delete from public.student_sessions where name = r.name and exp <= now();
  insert into public.student_sessions (name, token_hash, exp)
  values (r.name, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  select data into prog from public.progress where name = r.name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog,'name',r.name);
end $$;
revoke execute on function public.onyx_register_local(text, text) from public;
grant execute on function public.onyx_register_local(text, text) to anon, authenticated;


-- ===================== v43: primary-admin student account (limited) =====================
-- Aggregates only. No password/hash, notes, answers or session data ever
-- leave this function, and only the primary admin's valid session gets
-- anything at all (Yassmen/Elhalwany -> null).
create or replace function public.onyx_admin_student_account(p_aid text, p_token text, p_name text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare v_data jsonb; v_created timestamptz; v_name text;
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select s.name, s.created_at, coalesce(p.data, '{}'::jsonb)
    into v_name, v_created, v_data
    from public.students s
    left join public.progress p on p.name = s.name
   where public.onyx_norm_name(s.name) = public.onyx_norm_name(p_name)
   order by (s.name = p_name) desc limit 1;
  if v_name is null then
    -- admins are not students rows; their progress lives in admin_progress
    select ap.data into v_data from public.admin_progress ap
     where ap.aid = case p_name when 'السماحي' then 'elsamahy'
                                 when 'ياسمين' then 'yassmen'
                                 when 'الحلواني' then 'elhalawany' end;
    if v_data is null then return null; end if;
    v_name := p_name;
  end if;
  return jsonb_build_object(
    'name', v_name,
    'created_at', v_created,
    'pts', public.onyx_progress_points(v_data),
    'solved', (select count(*)::int from jsonb_each(
                 case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'right', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'ansN', (select count(*)::int from jsonb_each(
               case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'doneN', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'done')='object' then v_data->'done' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'exams', case when jsonb_typeof(v_data->'exams')='array'
                  then jsonb_array_length(v_data->'exams') else 0 end,
    'days', coalesce((select jsonb_agg(x) from (
                select jsonb_array_elements_text(
                  case when jsonb_typeof(v_data->'big'->'days')='array'
                       then v_data->'big'->'days' else '[]'::jsonb end) as x
                order by x desc limit 90) t), '[]'::jsonb),
    'avatar', v_data->'big'->>'avatar');
end $$;
revoke execute on function public.onyx_admin_student_account(text, text, text) from public;
grant execute on function public.onyx_admin_student_account(text, text, text) to anon, authenticated;


-- ===================== v44: room chat + max 10 members =====================
create table if not exists public.room_messages (
  id bigint generated always as identity primary key,
  code text not null,
  name text not null,
  msg text not null,
  created_at timestamptz not null default now()
);
create index if not exists room_messages_code_id_idx
  on public.room_messages (code, id);
alter table public.room_messages enable row level security;
revoke all on public.room_messages from anon, authenticated;

-- Join with the 10-member cap. Returns 'ok' (member, incl. already-member),
-- 'full' (10 members already and caller is not one of them), 'invalid'.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  insert into public.rooms (code, name) values (p_code, trim(p_room_name))
  on conflict (code) do nothing;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then return 'full'; end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- Same cap on the original boolean join (existing clients / sync).
create or replace function public.onyx_room_join(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  return public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code) = 'ok';
end $$;

create or replace function public.onyx_room_chat_send(
  p_name text, p_aid text, p_token text, p_code text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_id bigint; v_join text;
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 500
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  -- sending joins you first if there is a seat (cap still enforced)
  v_join := public.onyx_room_join2(p_name, p_aid, p_token, p_code, p_code);
  if v_join <> 'ok' then
    return jsonb_build_object('status', case when v_join = 'full' then 'full' else 'not_member' end);
  end if;
  insert into public.room_messages (code, name, msg)
  values (p_code, trim(p_name), trim(p_msg)) returning id into v_id;
  return jsonb_build_object('status','ok','id',v_id);
end $$;

create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if not exists (select 1 from public.room_members
                  where code = p_code and name = trim(p_name)) then
    return null;  -- members only
  end if;
  return jsonb_build_object(
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at from (
          select id, name, msg, created_at from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_send(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_list(text, text, text, text, bigint) from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_send(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_list(text, text, text, text, bigint) to anon, authenticated;


-- ===================== v45: dedupe rooms (ONYX vs ROOM-895941) =====================
-- Merge duplicate rooms into the real one. A duplicate is a room whose
-- NAME equals another room's CODE, or whose normalised name matches an
-- earlier room. Members and chat move; the duplicate row is deleted.
do $$
declare dup record; target text;
begin
  for dup in
    select r.code, r.name from public.rooms r
     where exists (select 1 from public.rooms o
                    where o.code <> r.code
                      and (r.name = o.code
                           or lower(trim(r.name)) = lower(trim(o.name))
                              and o.created_at < r.created_at))
     order by r.created_at desc
  loop
    select o.code into target from public.rooms o
     where o.code <> dup.code
       and (dup.name = o.code
            or lower(trim(dup.name)) = lower(trim(o.name)))
     order by (dup.name = o.code) desc, o.created_at asc
     limit 1;
    if target is null then continue; end if;
    insert into public.room_members (code, name)
      select target, name from public.room_members where code = dup.code
      on conflict do nothing;
    update public.room_messages set code = target where code = dup.code;
    delete from public.rooms where code = dup.code;
  end loop;
end $$;

-- join2 with name healing: real name replaces a code-name, never reverse.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  insert into public.rooms (code, name) values (p_code, trim(p_room_name))
  on conflict (code) do update set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then return 'full'; end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- join3: same cap, returns the real room name so joining by code displays
-- ONYX, not ROOM-895941.
create or replace function public.onyx_room_join3(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_status text; v_name text;
begin
  v_status := public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code);
  select name into v_name from public.rooms where code = p_code;
  return jsonb_build_object(
    'status', v_status,
    'name', coalesce(v_name, p_room_name),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb));
end $$;
revoke execute on function public.onyx_room_join3(text, text, text, text, text) from public;
grant execute on function public.onyx_room_join3(text, text, text, text, text) to anon, authenticated;


-- ===================== v46: consistent student stats =====================
-- Leaderboard rows now carry the breakdown computed from the same
-- progress row as pts: right, done_n, exams_n, bonus, computed, days.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           (coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where (at >= p_from or id like 'seed-%')
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;

-- Admin student account: same aggregates + bonus (pts = right*10 +
-- doneN*20 + exams*50 + bonus, always, from one progress row).
create or replace function public.onyx_admin_student_account(p_aid text, p_token text, p_name text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare v_data jsonb; v_created timestamptz; v_name text;
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select s.name, s.created_at, coalesce(p.data, '{}'::jsonb)
    into v_name, v_created, v_data
    from public.students s
    left join public.progress p on p.name = s.name
   where public.onyx_norm_name(s.name) = public.onyx_norm_name(p_name)
   order by (s.name = p_name) desc limit 1;
  if v_name is null then
    select ap.data into v_data from public.admin_progress ap
     where ap.aid = case p_name when 'السماحي' then 'elsamahy'
                                 when 'ياسمين' then 'yassmen'
                                 when 'الحلواني' then 'elhalawany' end;
    if v_data is null then return null; end if;
    v_name := p_name;
  end if;
  return jsonb_build_object(
    'name', v_name, 'created_at', v_created,
    'pts', public.onyx_progress_points(v_data),
    'solved', (select count(*)::int from jsonb_each(
                 case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'right', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'ansN', (select count(*)::int from jsonb_each(
               case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'doneN', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'done')='object' then v_data->'done' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'exams', case when jsonb_typeof(v_data->'exams')='array'
                  then jsonb_array_length(v_data->'exams') else 0 end,
    'bonus', case when jsonb_typeof(v_data->'big'->'bonus')='number'
                  then (v_data->'big'->>'bonus')::int else 0 end,
    'days', coalesce((select jsonb_agg(x) from (
                select jsonb_array_elements_text(
                  case when jsonb_typeof(v_data->'big'->'days')='array'
                       then v_data->'big'->'days' else '[]'::jsonb end) as x
                order by x desc limit 90) t), '[]'::jsonb),
    'avatar', v_data->'big'->>'avatar');
end $$;
revoke execute on function public.onyx_admin_student_account(text, text, text) from public;
grant execute on function public.onyx_admin_student_account(text, text, text) to anon, authenticated;

-- ===================== v49: friend requests =====================
create table if not exists public.friend_requests (
  from_name text not null,
  to_name text not null,
  status text not null default 'pending'
    check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (from_name, to_name)
);
create index if not exists friend_requests_to_idx
  on public.friend_requests (to_name, status);
alter table public.friend_requests enable row level security;
revoke all on public.friend_requests from anon, authenticated;

-- Resolve a typed name to the unique account name (student or admin).
create or replace function public.onyx_resolve_name(p_name text)
returns text language sql stable security definer set search_path = public, extensions as $$
  select coalesce(
    (select s.name from public.students s
      where public.onyx_norm_name(s.name) = public.onyx_norm_name(p_name)
      order by (s.name = p_name) desc limit 1),
    case public.onyx_norm_name(p_name)
      when public.onyx_norm_name('السماحي') then 'السماحي'
      when public.onyx_norm_name('ياسمين') then 'ياسمين'
      when public.onyx_norm_name('الحلواني') then 'الحلواني' end)
$$;
revoke execute on function public.onyx_resolve_name(text) from public, anon, authenticated;

create or replace function public.onyx_friend_send(
  p_name text, p_aid text, p_token text, p_to text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_to text; v_status text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_to := public.onyx_resolve_name(trim(coalesce(p_to,'')));
  if v_to is null then return jsonb_build_object('status','notfound'); end if;
  if public.onyx_norm_name(v_to) = public.onyx_norm_name(p_name) then
    return jsonb_build_object('status','self');
  end if;
  -- already friends either direction?
  select status into v_status from public.friend_requests
   where (from_name = p_name and to_name = v_to)
      or (from_name = v_to and to_name = p_name)
   order by (status = 'accepted') desc limit 1;
  if v_status = 'accepted' then
    return jsonb_build_object('status','accepted','name',v_to);
  end if;
  if v_status = 'pending' then
    return jsonb_build_object('status','pending','name',v_to);
  end if;
  insert into public.friend_requests (from_name, to_name, status)
  values (p_name, v_to, 'pending')
  on conflict (from_name, to_name)
    do update set status = 'pending', updated_at = now();
  return jsonb_build_object('status','ok','name',v_to);
end $$;

create or replace function public.onyx_friend_respond(
  p_name text, p_aid text, p_token text, p_from text, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_from text; n int;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_from := public.onyx_resolve_name(trim(coalesce(p_from,'')));
  if v_from is null then return jsonb_build_object('status','notfound'); end if;
  update public.friend_requests
     set status = case when p_accept then 'accepted' else 'rejected' end,
         updated_at = now()
   where from_name = v_from and to_name = p_name and status = 'pending';
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('status','none'); end if;
  return jsonb_build_object('status',
    case when p_accept then 'accepted' else 'rejected' end, 'name', v_from);
end $$;

create or replace function public.onyx_friend_list(
  p_name text, p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  return jsonb_build_object(
    'incoming', coalesce((select jsonb_agg(jsonb_build_object(
        'name', fr.from_name,
        'avatar', (select p.data->'big'->>'avatar' from public.progress p
                    where p.name = fr.from_name))
        order by fr.created_at desc)
      from public.friend_requests fr
      where fr.to_name = p_name and fr.status = 'pending'), '[]'::jsonb),
    'outgoing', coalesce((select jsonb_agg(jsonb_build_object(
        'name', fr.to_name,
        'avatar', (select p.data->'big'->>'avatar' from public.progress p
                    where p.name = fr.to_name))
        order by fr.created_at desc)
      from public.friend_requests fr
      where fr.from_name = p_name and fr.status = 'pending'), '[]'::jsonb),
    'friends', coalesce((select jsonb_agg(jsonb_build_object(
        'name', f.name, 'avatar', f.avatar, 'pts', f.pts, 'solved', f.solved)
        order by f.pts desc)
      from (
        select case when fr.from_name = p_name then fr.to_name
                    else fr.from_name end as name,
               p.data->'big'->>'avatar' as avatar,
               public.onyx_progress_points(coalesce(p.data,'{}'::jsonb)) as pts,
               coalesce((select count(*)::int from jsonb_each(
                 case when jsonb_typeof(p.data->'ans')='object'
                      then p.data->'ans' else '{}'::jsonb end)),0) as solved
          from public.friend_requests fr
          left join public.progress p
            on p.name = case when fr.from_name = p_name then fr.to_name
                             else fr.from_name end
         where fr.status = 'accepted'
           and (fr.from_name = p_name or fr.to_name = p_name)
      ) f), '[]'::jsonb));
end $$;
revoke execute on function public.onyx_friend_send(text, text, text, text) from public;
revoke execute on function public.onyx_friend_respond(text, text, text, text, boolean) from public;
revoke execute on function public.onyx_friend_list(text, text, text) from public;
grant execute on function public.onyx_friend_send(text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_friend_respond(text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.onyx_friend_list(text, text, text) to anon, authenticated;

-- ===================== v55: 3-room limit, creator/primary delete,
-- primary-admin-only oversight of all rooms (edit 55) =====================
-- Rules: every user (students AND the other admins Yassmen/El-Halawany --
-- no admin bypass for them) may create+join 3 rooms total. Existing
-- memberships over 3 are grandfathered; no new create/join until under 3.
-- Only the room creator or the PRIMARY ADMIN (elsamahy) can delete a room.
-- Only the primary admin can list all rooms and read any room's chat
-- without joining. Deleted rooms leave a tombstone so members' auto-sync
-- can never resurrect them.

alter table public.rooms add column if not exists creator_name text;
-- Backfill: earliest member is the creator of pre-v55 rooms.
update public.rooms r set creator_name = (
  select m.name from public.room_members m
   where m.code = r.code order by m.joined_at asc, m.name asc limit 1)
 where r.creator_name is null;

create table if not exists public.deleted_rooms (
  code text primary key,
  name text,
  creator_name text,
  deleted_by text,
  deleted_at timestamptz not null default now()
);
alter table public.deleted_rooms enable row level security;
revoke all on public.deleted_rooms from anon, authenticated;

-- Internal helper: primary admin = elsamahy with a valid admin token.
create or replace function public.onyx_is_primary(p_aid text, p_token text)
returns boolean language sql stable security definer
set search_path = public, extensions as $$
  select p_aid = 'elsamahy' and public.onyx_admin_ok(p_aid, p_token)
$$;
revoke execute on function public.onyx_is_primary(text, text)
  from public, anon, authenticated;

-- FIX (review 2026-12-25): an admin token must be bound to THAT admin's
-- own name -- previously any admin could pass p_name = the creator and
-- manage/delete someone else's room.
create or replace function public.onyx_admin_name_ok(p_aid text, p_name text)
returns boolean language sql immutable set search_path = public, extensions as $$
  select public.onyx_norm_name(p_name) in (select public.onyx_norm_name(x) from unnest(case p_aid
    when 'elsamahy' then array['elsamahy','el-samahy','el samahy','السماحي','eng el-samahy']
    when 'yassmen' then array['yassmen','yassmen atiya','yasmen','ياسمين','ياسمين عطية','eng yassmen atiya']
    when 'elhalawany' then array['elhalawany','el-halawany','el halawany','الحلواني','eng el-halawany']
    else array[]::text[] end) as x)
$$;
revoke execute on function public.onyx_admin_name_ok(text, text)
  from public, anon, authenticated;


-- Join/create with: deleted tombstone, 3-room user limit (primary exempt),
-- 10-member cap. Per-user + per-room advisory locks serialize joins so two
-- simultaneous joins cannot race past 3, and join-vs-delete cannot
-- resurrect a deleted room. Returns ok/full/room_limit/deleted/invalid.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_existed boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room_user:' || trim(p_name)));
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return 'deleted';
  end if;
  select exists (select 1 from public.rooms where code = p_code) into v_existed;
  insert into public.rooms (code, name, creator_name)
  values (p_code, trim(p_room_name), trim(p_name))
  on conflict (code) do update
    set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';  -- already a member: grandfathered even over the limit
  end if;
  if not public.onyx_is_primary(p_aid, p_token) then
    select count(*) into n from public.room_members where name = trim(p_name);
    if n >= 3 then
      if not v_existed then delete from public.rooms where code = p_code; end if;
      return 'room_limit';
    end if;
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then
    if not v_existed then delete from public.rooms where code = p_code; end if;
    return 'full';
  end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- join3: same rules, returns real name + creator + members.
create or replace function public.onyx_room_join3(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_status text; v_name text; v_creator text;
begin
  v_status := public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code);
  select name, creator_name into v_name, v_creator
    from public.rooms where code = p_code;
  if v_name is null then
    select name, creator_name into v_name, v_creator
      from public.deleted_rooms where code = p_code;
  end if;
  return jsonb_build_object(
    'status', v_status,
    'name', coalesce(v_name, p_room_name),
    'creator', v_creator,
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb));
end $$;

-- Chat list: members only -- except the PRIMARY ADMIN, who may read any
-- room's chat without joining. Other admins get no bypass.
create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  if not public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return null;  -- members only
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at from (
          select id, name, msg, created_at from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

-- Chat send: joins first if there is a seat (caps enforced) -- except the
-- primary admin viewing a room he is not a member of: view-only, no join.
create or replace function public.onyx_room_chat_send(
  p_name text, p_aid text, p_token text, p_code text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_id bigint; v_join text;
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 500
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status','deleted');
  end if;
  if public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return jsonb_build_object('status','view_only');
  end if;
  v_join := public.onyx_room_join2(p_name, p_aid, p_token, p_code, p_code);
  if v_join <> 'ok' then
    return jsonb_build_object('status',
      case when v_join in ('full','room_limit','deleted','removed','name_taken') then v_join
           else 'not_member' end);
  end if;
  insert into public.room_messages (code, name, msg)
  values (p_code, trim(p_name), trim(p_msg)) returning id into v_id;
  return jsonb_build_object('status','ok','id',v_id);
end $$;

-- Delete a room: creator or PRIMARY ADMIN only. Other admins are
-- forbidden unless they created the room. Tombstone first, then wipe
-- messages + members + room, all under the per-room lock.
create or replace function public.onyx_room_delete(
  p_name text, p_aid text, p_token text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_creator text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','invalid');
  end if;
  if p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  select name, creator_name into v_name, v_creator
    from public.rooms where code = p_code for update;
  if v_name is null then
    if exists (select 1 from public.deleted_rooms where code = p_code) then
      return jsonb_build_object('status','deleted');
    end if;
    return jsonb_build_object('status','notfound');
  end if;
  if not public.onyx_is_primary(p_aid, p_token)
     and (v_creator is null or v_creator <> trim(p_name)
          or not (public.onyx_student_ok(p_name, p_token)
                  or (public.onyx_admin_ok(p_aid, p_token)
                      and public.onyx_admin_name_ok(p_aid, p_name)))) then
    return jsonb_build_object('status','forbidden');
  end if;
  insert into public.deleted_rooms (code, name, creator_name, deleted_by)
  values (p_code, v_name, v_creator, trim(p_name))
  on conflict (code) do nothing;
  delete from public.room_messages where code = p_code;
  delete from public.room_members where code = p_code;
  delete from public.rooms where code = p_code;
  return jsonb_build_object('status','ok');
end $$;

-- PRIMARY ADMIN ONLY: every room with creator, members, last activity.
create or replace function public.onyx_primary_rooms_list(
  p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_is_primary(p_aid, p_token) then
    return null;
  end if;
  return coalesce((select jsonb_agg(row_to_json(t)::jsonb
                                     order by t.last_activity desc nulls last)
    from (
      select r.code as code, r.name as name, r.creator_name as creator,
             (select count(*)::int from public.room_members m
               where m.code = r.code) as member_count,
             coalesce((select jsonb_agg(m.name order by m.name)
                         from public.room_members m where m.code = r.code),
                      '[]'::jsonb) as members,
             greatest(r.created_at,
                      coalesce((select max(msg.created_at)
                                  from public.room_messages msg
                                 where msg.code = r.code), r.created_at))
               as last_activity,
             r.created_at as created_at
        from public.rooms r
       order by last_activity desc
       limit 200) t), '[]'::jsonb);
end $$;

-- Rooms leaderboard now carries the creator too.
create or replace function public.onyx_rooms_leaderboard()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.average desc, t.total desc),
                  '[]'::jsonb)
  from (
    select r.code as code, r.name as name, r.creator_name as creator,
           count(m.name)::int as member_count,
           coalesce(jsonb_agg(m.name order by m.name), '[]'::jsonb) as members,
           coalesce(sum(public.onyx_member_points(m.name)), 0)::int as total,
           round(coalesce(sum(public.onyx_member_points(m.name)), 0)::numeric
                 / greatest(count(m.name), 1), 1) as average
    from public.rooms r
    join public.room_members m on m.code = r.code
    group by r.code, r.name, r.creator_name
    order by average desc, total desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_join3(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_send(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_list(text, text, text, text, bigint) from public;
revoke execute on function public.onyx_room_delete(text, text, text, text) from public;
revoke execute on function public.onyx_primary_rooms_list(text, text) from public;
revoke execute on function public.onyx_rooms_leaderboard() from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_join3(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_send(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_list(text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_room_delete(text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_primary_rooms_list(text, text) to anon, authenticated;
grant execute on function public.onyx_rooms_leaderboard() to anon, authenticated;
revoke all on public.rooms, public.room_members, public.room_messages,
  public.deleted_rooms from anon, authenticated;

-- ===================== v57: private chat between friends (edit 57) =====================
-- 1-to-1 messages only between ACCEPTED friends. Server checks auth
-- (student session or admin session) AND accepted friendship in either
-- direction on every read/send; nobody else (including other admins)
-- can read a pair's chat through these functions. Primary admin gets no
-- special access here -- oversight stays rooms-only (edit 55).
create table if not exists public.friend_messages (
  id bigint generated always as identity primary key,
  from_name text not null,
  to_name text not null,
  msg text not null check (char_length(msg) between 1 and 500),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists friend_messages_pair_idx
  on public.friend_messages (from_name, to_name, id);
create index if not exists friend_messages_unread_idx
  on public.friend_messages (to_name, read_at);
alter table public.friend_messages enable row level security;
revoke all on public.friend_messages from anon, authenticated;

create or replace function public.onyx_are_friends(p_a text, p_b text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (
    select 1 from public.friend_requests fr
     where fr.status = 'accepted'
       and ((fr.from_name = p_a and fr.to_name = p_b)
         or (fr.from_name = p_b and fr.to_name = p_a)))
$$;
revoke execute on function public.onyx_are_friends(text, text) from public, anon, authenticated;

create or replace function public.onyx_friend_chat_send(
  p_name text, p_aid text, p_token text, p_friend text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text; v_msg text := trim(coalesce(p_msg,''));
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  if v_msg = '' then return jsonb_build_object('status','empty'); end if;
  insert into public.friend_messages (from_name, to_name, msg)
  values (p_name, v_friend, left(v_msg, 500));
  return jsonb_build_object('status','ok','name',v_friend);
end $$;

create or replace function public.onyx_friend_chat_list(
  p_name text, p_aid text, p_token text, p_friend text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  update public.friend_messages set read_at = now()
   where from_name = v_friend and to_name = p_name and read_at is null;
  return jsonb_build_object('status','ok','name',v_friend,
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'name', m.from_name, 'msg', m.msg,
        'at', extract(epoch from m.created_at) * 1000)
        order by m.id)
      from (select * from public.friend_messages
             where ((from_name = p_name and to_name = v_friend)
                 or (from_name = v_friend and to_name = p_name))
               and id > coalesce(p_after,0)
             order by id desc limit 200) m), '[]'::jsonb));
end $$;

create or replace function public.onyx_friend_unread(
  p_name text, p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  return coalesce((select jsonb_object_agg(from_name, n)
    from (select from_name, count(*)::int as n
            from public.friend_messages
           where to_name = p_name and read_at is null
           group by from_name) u), '{}'::jsonb);
end $$;

revoke execute on function public.onyx_friend_chat_send(text, text, text, text, text) from public;
revoke execute on function public.onyx_friend_chat_list(text, text, text, text, bigint) from public;
revoke execute on function public.onyx_friend_unread(text, text, text) from public;
grant execute on function public.onyx_friend_chat_send(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_friend_chat_list(text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_friend_unread(text, text, text) to anon, authenticated;
revoke all on public.friend_messages from anon, authenticated;

-- ===================== v61: reply/quote in chats (edit 61) =====================
alter table public.room_messages
  add column if not exists reply_to_id bigint,
  add column if not exists reply_name text,
  add column if not exists reply_msg text;
alter table public.friend_messages
  add column if not exists reply_to_id bigint,
  add column if not exists reply_name text,
  add column if not exists reply_msg text;

-- Room chat list now carries the quote snapshot.
create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  if not public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return null;  -- members only
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at,
               reply_to_id as reply_id, reply_name, reply_msg from (
          select id, name, msg, created_at, reply_to_id, reply_name, reply_msg
            from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

-- Room chat send with optional quote (p_reply_id). The snapshot is taken
-- from the quoted row in THIS room only; an id from elsewhere is ignored.
drop function if exists public.onyx_room_chat_send(text, text, text, text, text);
create or replace function public.onyx_room_chat_send(
  p_name text, p_aid text, p_token text, p_code text, p_msg text,
  p_reply_id bigint default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_id bigint; v_join text; v_qname text; v_qmsg text;
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 500
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status','deleted');
  end if;
  if public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return jsonb_build_object('status','view_only');
  end if;
  v_join := public.onyx_room_join2(p_name, p_aid, p_token, p_code, p_code);
  if v_join <> 'ok' then
    return jsonb_build_object('status',
      case when v_join in ('full','room_limit','deleted','removed','name_taken') then v_join
           else 'not_member' end);
  end if;
  if p_reply_id is not null then
    select name, left(msg, 200) into v_qname, v_qmsg
      from public.room_messages where id = p_reply_id and code = p_code;
  end if;
  insert into public.room_messages (code, name, msg, reply_to_id, reply_name, reply_msg)
  values (p_code, trim(p_name), trim(p_msg),
          case when v_qname is null then null else p_reply_id end, v_qname, v_qmsg)
  returning id into v_id;
  return jsonb_build_object('status','ok','id',v_id);
end $$;

-- Friend chat send with optional quote (same-conversation only).
drop function if exists public.onyx_friend_chat_send(text, text, text, text, text);
create or replace function public.onyx_friend_chat_send(
  p_name text, p_aid text, p_token text, p_friend text, p_msg text,
  p_reply_id bigint default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text; v_msg text := trim(coalesce(p_msg,''));
        v_id bigint; v_qname text; v_qmsg text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  if v_msg = '' then return jsonb_build_object('status','empty'); end if;
  if p_reply_id is not null then
    select from_name, left(msg, 200) into v_qname, v_qmsg
      from public.friend_messages
     where id = p_reply_id
       and ((from_name = p_name and to_name = v_friend)
         or (from_name = v_friend and to_name = p_name));
  end if;
  insert into public.friend_messages
    (from_name, to_name, msg, reply_to_id, reply_name, reply_msg)
  values (p_name, v_friend, left(v_msg, 500),
          case when v_qname is null then null else p_reply_id end, v_qname, v_qmsg)
  returning id into v_id;
  return jsonb_build_object('status','ok','name',v_friend,'id',v_id);
end $$;

-- Friend chat list now carries the quote snapshot.
create or replace function public.onyx_friend_chat_list(
  p_name text, p_aid text, p_token text, p_friend text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  update public.friend_messages set read_at = now()
   where from_name = v_friend and to_name = p_name and read_at is null;
  return jsonb_build_object('status','ok','name',v_friend,
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'name', m.from_name, 'msg', m.msg,
        'at', extract(epoch from m.created_at) * 1000,
        'reply_id', m.reply_to_id, 'reply_name', m.reply_name,
        'reply_msg', m.reply_msg)
        order by m.id)
      from (select * from public.friend_messages
             where ((from_name = p_name and to_name = v_friend)
                 or (from_name = v_friend and to_name = p_name))
               and id > coalesce(p_after,0)
             order by id desc limit 200) m), '[]'::jsonb));
end $$;

revoke execute on function public.onyx_room_chat_send(text, text, text, text, text, bigint) from public;
revoke execute on function public.onyx_friend_chat_send(text, text, text, text, text, bigint) from public;
grant execute on function public.onyx_room_chat_send(text, text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_friend_chat_send(text, text, text, text, text, bigint) to anon, authenticated;
revoke all on public.room_messages, public.friend_messages from anon, authenticated;

-- ===================== v64: seen indicator (edit 64) =====================
-- Friend chat list now also returns seen_id: the highest of MY messages
-- the friend has read (read_at is stamped when they open the chat).
create or replace function public.onyx_friend_chat_list(
  p_name text, p_aid text, p_token text, p_friend text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  update public.friend_messages set read_at = now()
   where from_name = v_friend and to_name = p_name and read_at is null;
  return jsonb_build_object('status','ok','name',v_friend,
    'seen_id', coalesce((select max(id) from public.friend_messages
                          where from_name = p_name and to_name = v_friend
                            and read_at is not null), 0),
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'name', m.from_name, 'msg', m.msg,
        'at', extract(epoch from m.created_at) * 1000,
        'reply_id', m.reply_to_id, 'reply_name', m.reply_name,
        'reply_msg', m.reply_msg)
        order by m.id)
      from (select * from public.friend_messages
             where ((from_name = p_name and to_name = v_friend)
                 or (from_name = v_friend and to_name = p_name))
               and id > coalesce(p_after,0)
             order by id desc limit 200) m), '[]'::jsonb));
end $$;

-- Room seen: last-read message id per member, stamped on chat open.
create table if not exists public.room_reads (
  code text not null,
  name text not null,
  last_read_id bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (code, name)
);
revoke all on public.room_reads from anon, authenticated;

create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_member boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  v_member := exists (select 1 from public.room_members
                       where code = p_code and name = trim(p_name));
  if not public.onyx_is_primary(p_aid, p_token) and not v_member then
    return null;  -- members only
  end if;
  if v_member then
    insert into public.room_reads (code, name, last_read_id, updated_at)
    values (p_code, trim(p_name),
            coalesce((select max(id) from public.room_messages where code = p_code), 0),
            now())
    on conflict (code, name) do update
      set last_read_id = greatest(public.room_reads.last_read_id, excluded.last_read_id),
          updated_at = now();
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'reads', coalesce((select jsonb_agg(jsonb_build_object(
                           'name', name, 'last_read_id', last_read_id))
                         from public.room_reads where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at,
               reply_to_id as reply_id, reply_name, reply_msg from (
          select id, name, msg, created_at, reply_to_id, reply_name, reply_msg
            from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

-- ============================================================
-- Edit 74: unique room names. A second room named "ONYX" (or any
-- normalised look-alike: case/spaces/hamza variants) is rejected with
-- status 'name_taken'; "ONYX 2" is a different name and is allowed.
-- Placeholder rooms still named by their code do not block names.
-- ============================================================
do $$ begin
  create unique index if not exists rooms_norm_name_uidx
    on public.rooms (public.onyx_norm_name(name))
    where name <> code;
exception when others then
  raise notice 'rooms norm unique index skipped (legacy duplicates?): %', sqlerrm;
end $$;

create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_existed boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room_user:' || trim(p_name)));
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  if trim(p_room_name) <> p_code then
    perform pg_advisory_xact_lock(
      hashtext('onyx_room_name:' || public.onyx_norm_name(p_room_name)));
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return 'deleted';
  end if;
  select exists (select 1 from public.rooms where code = p_code) into v_existed;
  -- Unique room name: only when this call would create the room or give a
  -- placeholder room its real name. Joining by code (name = code) and
  -- re-joining an existing named room never trip this.
  if trim(p_room_name) <> p_code
     and (not v_existed or exists (select 1 from public.rooms
                                    where code = p_code and name = code))
     and exists (select 1 from public.rooms
                  where code <> p_code and name <> code
                    and public.onyx_norm_name(name)
                        = public.onyx_norm_name(p_room_name)) then
    return 'name_taken';
  end if;
  insert into public.rooms (code, name, creator_name)
  values (p_code, trim(p_room_name), trim(p_name))
  on conflict (code) do update
    set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  if not public.onyx_is_primary(p_aid, p_token) then
    select count(*) into n from public.room_members where name = trim(p_name);
    if n >= 3 then
      if not v_existed then delete from public.rooms where code = p_code; end if;
      return 'room_limit';
    end if;
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then
    if not v_existed then delete from public.rooms where code = p_code; end if;
    return 'full';
  end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;
revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;


-- ============================================================
-- Edit 75: room settings -- CREATOR or PRIMARY ADMIN only.
-- Change the room avatar (preset SVG data URI or uploaded photo,
-- stored on rooms.avatar and returned by leaderboard / primary
-- list / join3 / chat list) and remove a member. Removed members
-- land in room_removed and join2 refuses them with 'removed', so
-- auto-sync or re-typing the code cannot resurrect them. Other
-- admins manage only rooms they created. The creator can only be
-- removed by the primary admin, and nobody removes themselves.
-- ============================================================
alter table public.rooms add column if not exists avatar text;
create table if not exists public.room_removed (
  code text not null,
  name text not null,
  removed_by text,
  removed_at timestamptz not null default now(),
  primary key (code, name)
);
alter table public.room_removed enable row level security;
revoke all on public.room_removed from anon, authenticated;

create or replace function public.onyx_room_can_manage(
  p_name text, p_aid text, p_token text, p_code text)
returns boolean language sql stable security definer
set search_path = public, extensions as $$
  select public.onyx_is_primary(p_aid, p_token)
      or exists (select 1 from public.rooms r
                  where r.code = p_code
                    and r.creator_name is not null
                    and r.creator_name = trim(p_name)
                    and (public.onyx_student_ok(p_name, p_token)
                         or (public.onyx_admin_ok(p_aid, p_token)
                             and public.onyx_admin_name_ok(p_aid, p_name)))
                    and not exists (select 1 from public.room_removed x
                                     where x.code = p_code
                                       and x.name = trim(p_name)))
$$;
revoke execute on function public.onyx_room_can_manage(text, text, text, text)
  from public, anon, authenticated;

create or replace function public.onyx_room_set_avatar(
  p_name text, p_aid text, p_token text, p_code text, p_avatar text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$'
     or (p_avatar is not null
         and (p_avatar !~ '^data:image/(png|jpeg|jpg|webp|svg\+xml);'
              or length(p_avatar) > 200000)) then
    return jsonb_build_object('status','invalid');
  end if;
  if not exists (select 1 from public.rooms where code = p_code) then
    return jsonb_build_object('status','notfound');
  end if;
  if not public.onyx_room_can_manage(p_name, p_aid, p_token, p_code) then
    return jsonb_build_object('status','forbidden');
  end if;
  update public.rooms set avatar = p_avatar where code = p_code;
  return jsonb_build_object('status','ok');
end $$;

create or replace function public.onyx_room_remove_member(
  p_name text, p_aid text, p_token text, p_code text, p_member text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_creator text;
begin
  if p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$'
     or p_member is null or length(trim(p_member)) = 0
     or length(p_member) > 80 then
    return jsonb_build_object('status','invalid');
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  select creator_name into v_creator
    from public.rooms where code = p_code for update;
  if not found then
    return jsonb_build_object('status','notfound');
  end if;
  if not public.onyx_room_can_manage(p_name, p_aid, p_token, p_code) then
    return jsonb_build_object('status','forbidden');
  end if;
  if trim(p_member) = trim(p_name) then
    return jsonb_build_object('status','forbidden');
  end if;
  if v_creator is not null and trim(p_member) = v_creator
     and not public.onyx_is_primary(p_aid, p_token) then
    return jsonb_build_object('status','creator');
  end if;
  if not exists (select 1 from public.room_members
                  where code = p_code and name = trim(p_member)) then
    return jsonb_build_object('status','notfound');
  end if;
  delete from public.room_members
   where code = p_code and name = trim(p_member);
  delete from public.room_reads
   where code = p_code and name = trim(p_member);
  insert into public.room_removed (code, name, removed_by)
  values (p_code, trim(p_member), trim(p_name))
  on conflict (code, name) do update
    set removed_by = excluded.removed_by, removed_at = now();
  return jsonb_build_object('status','ok',
    'member_count', (select count(*)::int from public.room_members
                      where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code),
                        '[]'::jsonb));
end $$;

-- join2: a removed member is refused ('removed') before any seat
-- logic; everyone else keeps the edit-74 behaviour verbatim.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_existed boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room_user:' || trim(p_name)));
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  if trim(p_room_name) <> p_code then
    perform pg_advisory_xact_lock(
      hashtext('onyx_room_name:' || public.onyx_norm_name(p_room_name)));
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return 'deleted';
  end if;
  if exists (select 1 from public.room_removed
              where code = p_code and name = trim(p_name))
     and not public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return 'removed';
  end if;
  select exists (select 1 from public.rooms where code = p_code) into v_existed;
  if trim(p_room_name) <> p_code
     and (not v_existed or exists (select 1 from public.rooms
                                    where code = p_code and name = code))
     and exists (select 1 from public.rooms
                  where code <> p_code and name <> code
                    and public.onyx_norm_name(name)
                        = public.onyx_norm_name(p_room_name)) then
    return 'name_taken';
  end if;
  insert into public.rooms (code, name, creator_name)
  values (p_code, trim(p_room_name), trim(p_name))
  on conflict (code) do update
    set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  if not public.onyx_is_primary(p_aid, p_token) then
    select count(*) into n from public.room_members where name = trim(p_name);
    if n >= 3 then
      if not v_existed then delete from public.rooms where code = p_code; end if;
      return 'room_limit';
    end if;
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then
    if not v_existed then delete from public.rooms where code = p_code; end if;
    return 'full';
  end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- join3 / chat list / leaderboard / primary list now carry avatar;
-- chat list also reports 'removed' to a removed member.
create or replace function public.onyx_room_join3(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_status text; v_name text; v_creator text; v_avatar text;
begin
  v_status := public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code);
  select name, creator_name, avatar into v_name, v_creator, v_avatar
    from public.rooms where code = p_code;
  if v_name is null then
    select name, creator_name into v_name, v_creator
      from public.deleted_rooms where code = p_code;
  end if;
  return jsonb_build_object(
    'status', v_status,
    'name', coalesce(v_name, p_room_name),
    'creator', v_creator,
    'avatar', v_avatar,
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb));
end $$;

create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_member boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  v_member := exists (select 1 from public.room_members
                       where code = p_code and name = trim(p_name));
  if not v_member and not public.onyx_is_primary(p_aid, p_token)
     and exists (select 1 from public.room_removed
                  where code = p_code and name = trim(p_name)) then
    return jsonb_build_object('status', 'removed');
  end if;
  if not public.onyx_is_primary(p_aid, p_token) and not v_member then
    return null;  -- members only
  end if;
  if v_member then
    insert into public.room_reads (code, name, last_read_id, updated_at)
    values (p_code, trim(p_name),
            coalesce((select max(id) from public.room_messages where code = p_code), 0),
            now())
    on conflict (code, name) do update
      set last_read_id = greatest(public.room_reads.last_read_id, excluded.last_read_id),
          updated_at = now();
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'avatar', (select avatar from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'reads', coalesce((select jsonb_agg(jsonb_build_object(
                           'name', name, 'last_read_id', last_read_id))
                         from public.room_reads where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at,
               reply_to_id as reply_id, reply_name, reply_msg from (
          select id, name, msg, created_at, reply_to_id, reply_name, reply_msg
            from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

create or replace function public.onyx_primary_rooms_list(
  p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_is_primary(p_aid, p_token) then
    return null;
  end if;
  return coalesce((select jsonb_agg(row_to_json(t)::jsonb
                                     order by t.last_activity desc nulls last)
    from (
      select r.code as code, r.name as name, r.creator_name as creator,
             r.avatar as avatar,
             (select count(*)::int from public.room_members m
               where m.code = r.code) as member_count,
             coalesce((select jsonb_agg(m.name order by m.name)
                         from public.room_members m where m.code = r.code),
                      '[]'::jsonb) as members,
             greatest(r.created_at,
                      coalesce((select max(msg.created_at)
                                  from public.room_messages msg
                                 where msg.code = r.code), r.created_at))
               as last_activity,
             r.created_at as created_at
        from public.rooms r
       order by last_activity desc
       limit 200) t), '[]'::jsonb);
end $$;

create or replace function public.onyx_rooms_leaderboard()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.average desc, t.total desc),
                  '[]'::jsonb)
  from (
    select r.code as code, r.name as name, r.creator_name as creator,
           r.avatar as avatar,
           count(m.name)::int as member_count,
           coalesce(jsonb_agg(m.name order by m.name), '[]'::jsonb) as members,
           coalesce(sum(public.onyx_member_points(m.name)), 0)::int as total,
           round(coalesce(sum(public.onyx_member_points(m.name)), 0)::numeric
                 / greatest(count(m.name), 1), 1) as average
    from public.rooms r
    join public.room_members m on m.code = r.code
    group by r.code, r.name, r.creator_name, r.avatar
    order by average desc, total desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_join3(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_list(text, text, text, text, bigint) from public;
revoke execute on function public.onyx_room_set_avatar(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_remove_member(text, text, text, text, text) from public;
revoke execute on function public.onyx_primary_rooms_list(text, text) from public;
revoke execute on function public.onyx_rooms_leaderboard() from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_join3(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_list(text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_room_set_avatar(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_remove_member(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_primary_rooms_list(text, text) to anon, authenticated;
grant execute on function public.onyx_rooms_leaderboard() to anon, authenticated;
revoke all on public.rooms, public.room_members, public.room_messages,
  public.deleted_rooms, public.room_removed from anon, authenticated;


-- ===================== v82: points audit =====================
-- Remove duplicated historical seed rows from the central ledger. The
-- leaderboard remainder (computed - recorded) rebuilds unrecorded points
-- exactly once, and clients re-seed under a fixed seed82-<subject> id.
delete from public.points_ledger where id like 'seed%' or id like '%:seed%' or id like 'adj82-%' or id like '%:adj82-%';

-- Negative deltas allowed (un-marking a lecture / resetting a section
-- must subtract from period points, not farm them).
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         to_timestamp(((e->>'t')::bigint) / 1000.0)
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do nothing;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

-- Admins sync their ledger too (before v82 they never did, so their
-- daily leaderboard always equalled their all-time total).
create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         to_timestamp(((e->>'t')::bigint) / 1000.0)
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do nothing;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- Leaderboard with the edit-82 invariant: period pts <= computed total.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           least(a.computed, greatest(0, coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0)))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== v94: seed points are not period earnings =====================
-- Edit 94: after Cairo midnight the daily board showed five students at
-- 50/20/20/20/10 -- exactly their all-time totals -- although they had
-- done nothing that day. Two leaks: (1) baseline seed82/adj82 ledger
-- rows were dated when a device first opened the site (after midnight
-- = "today"), and (2) onyx_leaderboard added the unrecorded remainder
-- (computed - recorded) to the CURRENT period, so any student with a
-- missing/incomplete central ledger showed their whole total every day.
-- Fix: baseline rows are re-dated to epoch and excluded from period
-- sums, the remainder is no longer added to any period, and points
-- sync forces baseline events to epoch even from older clients.
-- Period points now count ONLY real dated delta/bonus entries inside
-- the period, capped at the computed total (edit 82 invariant kept).
update public.points_ledger set at = 'epoch'::timestamptz
 where id like '%:seed82-%' or id like '%:adj82-%'
    or id like '%:seed%' or id like 'seed%';

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%';
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%';
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- Leaderboard: period pts = real dated entries in the period only.
-- No unrecorded-remainder top-up, no baseline seed/adj rows.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           least(a.computed, greatest(0, coalesce(l.period_pts, 0)))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as period_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== v97: presence for Elhalwany too =====================
-- Edit 97: Abouda asked that Elhalwany can see who is online/offline,
-- and ONLY that. Every other primary-only function (rooms oversight,
-- certificates, student account view, leaderboard export) is unchanged
-- and still rejects elhalawany/yassmen. Yassmen does NOT get presence.
create or replace function public.onyx_presence_list(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_aid not in ('elsamahy','elhalawany') or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', name, 'last_seen', last_seen))
                   from public.presence), '[]'::jsonb);
end $$;
revoke execute on function public.onyx_presence_list(text,text) from public;
grant execute on function public.onyx_presence_list(text,text) to anon, authenticated;


-- ===================== edit 105 (students / visitors in admin) =====================
-- Same as the hardening onyx_admin_data, plus account_type per student so
-- the admin panel can split 🎓 الطلاب / 👀 الزوار centrally on any device.
create or replace function public.onyx_admin_data(p_aid text, p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object(
                                            'name', s.name,
                                            'created_at', s.created_at,
                                            'account_type', coalesce(p.data->'big'->>'accountType','student'))
                                            order by s.created_at desc)
                          from public.students s
                          left join public.progress p on p.name = s.name), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object('id',id,'user_name',user_name,'msg',msg,
                                            'created_at',created_at,'pinned',pinned)
                                            order by pinned desc, created_at desc) from public.messages), '[]'::jsonb));
end $$;
revoke execute on function public.onyx_admin_data(text,text) from public;
grant execute on function public.onyx_admin_data(text,text) to anon, authenticated;

-- ===================== v114: merge jumps are not today's points =====================
-- A delta entry over 120 pts in one tick cannot be genuine earning
-- (answer 10, lecture 20, exam 50, tick every 4s); it is progress
-- pulled/merged from the server/another device landing on this device.
-- Re-date those rows to epoch: totals unchanged, period boards fixed.
update public.points_ledger set at = 'epoch'::timestamptz
 where pts > 120 and id like '%:d-%';

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
                   or ((e->>'id') like 'd-%' and (e->>'pts')::int > 120)
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%'
       or (public.points_ledger.id like '%:d-%' and public.points_ledger.pts > 120);
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
                   or ((e->>'id') like 'd-%' and (e->>'pts')::int > 120)
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%'
       or (public.points_ledger.id like '%:d-%' and public.points_ledger.pts > 120);
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- ===================== v115: period boards restart clean, all accounts =====================
-- Re-date every pre-115 dated delta/bonus row to epoch. Totals are
-- computed from progress, not from these rows, so nobody loses points;
-- only the contaminated daily/weekly/monthly sums are cleared.
update public.points_ledger set at = 'epoch'::timestamptz
 where id like '%:d-%' or id like '%:bonus-%'
    or (id like '%:d115-%' and pts > 60);

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- ===================== v116: restore genuine period points =====================
-- 1) Progress merge: ledger copies with original timestamps win over
--    copies edit 115 zeroed (see header).
create or replace function public.onyx_merge_progress(p_old jsonb, p_new jsonb)
returns jsonb language plpgsql immutable set search_path = public, extensions as $$
declare
  o jsonb := case when jsonb_typeof(p_old) = 'object' then p_old else '{}'::jsonb end;
  n jsonb := case when jsonb_typeof(p_new) = 'object' then p_new else '{}'::jsonb end;
  r jsonb; k text; v jsonb; ob jsonb; nb jsonb; big jsonb;
begin
  if n->'__allowShrink' = 'true'::jsonb then
    return n - '__allowShrink';
  end if;
  n := n - '__allowShrink';
  r := o || n;
  foreach k in array array['ans','done','pick'] loop
    r := jsonb_set(r, array[k],
      coalesce(case when jsonb_typeof(o->k) = 'object' then o->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->k) = 'object' then n->k end, '{}'::jsonb));
  end loop;
  -- pos: union, newer "at" wins per key
  v := coalesce(case when jsonb_typeof(o->'pos') = 'object' then o->'pos' end, '{}'::jsonb);
  for k, big in select key, value from jsonb_each(
      coalesce(case when jsonb_typeof(n->'pos') = 'object' then n->'pos' end, '{}'::jsonb)) loop
    if not (v ? k)
       or coalesce(case when big->>'at' ~ '^[0-9]+$' then (big->>'at')::bigint end, 0)
          >= coalesce(case when (v->k)->>'at' ~ '^[0-9]+$'
                            then ((v->k)->>'at')::bigint end, 0) then
      v := jsonb_set(v, array[k], big);
    end if;
  end loop;
  r := jsonb_set(r, array['pos'], v);
  -- exams: union by subject|at|score|total, new copy wins
  select coalesce(jsonb_agg(e order by e->>'subject', e->>'at'), '[]'::jsonb) into v
  from (select distinct on (key) e from (
          select 1 as src, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','') as key
          from jsonb_array_elements(
            case when jsonb_typeof(o->'exams') = 'array' then o->'exams' else '[]'::jsonb end) e
          union all
          select 2, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','')
          from jsonb_array_elements(
            case when jsonb_typeof(n->'exams') = 'array' then n->'exams' else '[]'::jsonb end) e
        ) s order by key, src desc) t;
  r := jsonb_set(r, array['exams'], v);
  -- examWrong: union per subject; lastExamQ: shallow union
  v := '{}'::jsonb;
  for k in select distinct key from (
      select key from jsonb_each(coalesce(case when jsonb_typeof(o->'examWrong') = 'object'
        then o->'examWrong' end, '{}'::jsonb))
      union
      select key from jsonb_each(coalesce(case when jsonb_typeof(n->'examWrong') = 'object'
        then n->'examWrong' end, '{}'::jsonb))) s loop
    v := jsonb_set(v, array[k], coalesce((
      select jsonb_agg(distinct x) from (
        select x from jsonb_array_elements(
          case when jsonb_typeof((o->'examWrong')->k) = 'array'
               then (o->'examWrong')->k else '[]'::jsonb end) x
        union
        select x from jsonb_array_elements(
          case when jsonb_typeof((n->'examWrong')->k) = 'array'
               then (n->'examWrong')->k else '[]'::jsonb end) x) u), '[]'::jsonb));
  end loop;
  if v <> '{}'::jsonb then r := jsonb_set(r, array['examWrong'], v); end if;
  if o ? 'lastExamQ' or n ? 'lastExamQ' then
    r := jsonb_set(r, array['lastExamQ'],
      coalesce(case when jsonb_typeof(o->'lastExamQ') = 'object' then o->'lastExamQ' end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->'lastExamQ') = 'object' then n->'lastExamQ' end, '{}'::jsonb));
  end if;
  -- big: shallow union + sub-unions, bonus keeps the max
  ob := coalesce(case when jsonb_typeof(o->'big') = 'object' then o->'big' end, '{}'::jsonb);
  nb := coalesce(case when jsonb_typeof(n->'big') = 'object' then n->'big' end, '{}'::jsonb);
  big := ob || nb;
  foreach k in array array['notes','flashKnown'] loop
    big := jsonb_set(big, array[k],
      coalesce(case when jsonb_typeof(ob->k) = 'object' then ob->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(nb->k) = 'object' then nb->k end, '{}'::jsonb));
  end loop;
  select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into v from (
    select x from jsonb_array_elements(
      case when jsonb_typeof(ob->'days') = 'array' then ob->'days' else '[]'::jsonb end) x
    union
    select x from jsonb_array_elements(
      case when jsonb_typeof(nb->'days') = 'array' then nb->'days' else '[]'::jsonb end) x) u;
  big := jsonb_set(big, array['days'], v);
  foreach k in array array['ledger','rooms','challenges'] loop
    select coalesce(jsonb_agg(e), '[]'::jsonb) into v
    from (select distinct on (key) e from (
            select 1 as src, e, coalesce(e->>'id', e::text) as key
            from jsonb_array_elements(
              case when jsonb_typeof(ob->k) = 'array' then ob->k else '[]'::jsonb end) e
            union all
            select 2, e, coalesce(e->>'id', e::text)
            from jsonb_array_elements(
              case when jsonb_typeof(nb->k) = 'array' then nb->k else '[]'::jsonb end) e
          ) s order by key,
              -- Edit 116: for the points ledger, a copy that still carries
              -- its original timestamp beats a copy edit 115 zeroed (t=0),
              -- so a device that opened edit 115 cannot destroy the
              -- evidence the v116 restore needs.
              (case when k = 'ledger'
                     and coalesce(e->>'t','') ~ '^[0-9]+$'
                     and (e->>'t')::bigint > 0 then 1 else 0 end) desc,
              src desc) t;
    big := jsonb_set(big, array[k], v);
  end loop;
  big := jsonb_set(big, array['bonus'], to_jsonb(greatest(
    coalesce(case when ob->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (ob->>'bonus')::numeric end, 0),
    coalesce(case when nb->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (nb->>'bonus')::numeric end, 0))));
  r := jsonb_set(r, array['big'], big);
  return r;
end $$;

-- 2) Reconstruct genuine earning from the progress ledgers and restore
--    those rows in points_ledger with their original timestamps.
with raw as (
  select p.name as name, e as e
    from public.progress p,
         jsonb_array_elements(case when jsonb_typeof(p.data->'big'->'ledger')='array' then p.data->'big'->'ledger' else '[]'::jsonb end) e
  union all
  select case ap.aid when 'elsamahy' then 'السماحي'
                     when 'yassmen' then 'ياسمين'
                     when 'elhalawany' then 'الحلواني' else ap.aid end,
         e
    from public.admin_progress ap,
         jsonb_array_elements(case when jsonb_typeof(ap.data->'big'->'ledger')='array' then ap.data->'big'->'ledger' else '[]'::jsonb end) e
),
entries as (
  select name,
         e->>'id' as id,
         e->>'subject' as subject,
         (e->>'pts')::int as pts,
         (e->>'t')::bigint as t_ms
    from raw
   where e->>'id' is not null and e->>'subject' is not null
     and coalesce(e->>'pts','') ~ '^-?[0-9]+$'
     and coalesce(e->>'t','') ~ '^[0-9]+$'
),
-- Recorded total per subject before the current week (Mon 2026-12-21
-- 00:00 Africa/Cairo): seed baseline + dated entries before the window.
-- adj82 rows are excluded: they are unrecorded-remainder plugs, some of
-- them created by the leak itself, so they must not move the anchor.
anchor as (
  select name, subject, sum(pts) as base
    from entries
   where (id like 'seed82-%')
      or (t_ms > 0 and t_ms < extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
          and id not like 'adj82-%' and id not like 'seed%')
   group by name, subject
),
cand as (
  select en.name, en.id, en.subject, en.pts, en.t_ms,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[1]::int as frm,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[2]::int as too,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[3] as day
    from entries en
   where en.id ~ '^d-[a-z]+--?[0-9]+--?[0-9]+-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     and en.t_ms >= extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
     and abs(en.pts) between 1 and 60
),
valid as (
  select * from cand
   where too - frm = pts
     and day = to_char(to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo','YYYY-MM-DD')
),
marked as (
  select v.*,
         lag(v.too) over w as prev_too,
         case when lag(v.too) over w is distinct from v.frm then 1 else 0 end as is_break
    from valid v
  window w as (partition by v.name, v.subject order by v.t_ms, v.frm)
),
chained as (
  select m.*,
         sum(m.is_break) over (partition by m.name, m.subject
                               order by m.t_ms, m.frm
                               rows between unbounded preceding and current row) as run_id
    from marked m
),
runs as (
  select name, subject, run_id,
         count(*) as n,
         sum(pts) as run_pts,
         min(frm) filter (where prev_too is distinct from frm) as first_frm,
         (max(t_ms) - min(t_ms)) / 60000.0 as minutes
    from chained
   group by name, subject, run_id
),
genuine_runs as (
  select r.name, r.subject, r.run_id
    from runs r
    left join anchor a on a.name = r.name and a.subject = r.subject
   where (r.n >= 3 and r.run_pts <= 60 + 150 * r.minutes)
      or (r.n < 3 and r.run_pts between 1 and 120
          and r.first_frm = coalesce(a.base, 0))
),
genuine as (
  select c.name, c.id, c.subject, c.pts, c.t_ms
    from chained c
    join genuine_runs g
      on g.name = c.name and g.subject = c.subject and g.run_id = c.run_id
  union all
  -- Daily-challenge bonus: paid once per day by construction.
  select name, id, subject, pts, t_ms
    from entries
   where id ~ '^bonus-daily-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     and subject = 'bonus' and pts between 1 and 50
     and t_ms >= extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
     and substring(id from 13) =
         to_char(to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo','YYYY-MM-DD')
)
insert into public.points_ledger (id, name, subject, pts, at)
select distinct on (name, id) name || ':' || id, name, subject, pts,
       to_timestamp(t_ms/1000.0)
  from genuine
 order by name, id, t_ms
on conflict (id) do update set at = excluded.at, pts = excluded.pts;

-- 3) Sync functions: a restored old-format row keeps its timestamp when an
--    old client re-sends it (conflict = do nothing); a NEW old-format row
--    nobody validated still lands as epoch, exactly like v115.
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;


-- ===================== v117: weekly/monthly include the baseline =====================
-- Same onyx_leaderboard as v94/v116, plus: when the period starts at or
-- before site launch (2026-12-24 00:00 Africa/Cairo), the undated
-- remainder (computed - all dated non-seed rows) counts in the period,
-- because it was necessarily earned after launch, inside that week/month.
-- Daily after launch day: p_from > launch, remainder excluded, no leak.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           least(a.computed, greatest(0, coalesce(l.period_pts, 0)
             + case when p_from <= timestamptz '2026-12-24 00:00:00+02'
                    then greatest(0, a.computed - coalesce(l.dated_all, 0))
                    else 0 end))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where at > 'epoch'::timestamptz
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as dated_all
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== v118: exact midnight-baseline period boards =====================
create table if not exists public.points_baseline (
  day date not null,
  name text not null,
  subject text not null,
  total int not null,
  created_at timestamptz not null default now(),
  primary key (day, name, subject)
);
alter table public.points_baseline enable row level security;
revoke all on public.points_baseline from anon, authenticated;

-- Capture the midnight baseline for a Cairo day (idempotent): for every
-- account and subject, baseline = computed total now minus trusted dated
-- ledger rows since that midnight. Called lazily by the leaderboard and
-- the points-sync functions, and hourly by pg_cron when available, so
-- the first capture of a day is exact whenever it happens that day.
create or replace function public.onyx_snapshot_baseline(p_day date)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_from timestamptz := (p_day::timestamp at time zone 'Africa/Cairo');
begin
  insert into public.points_baseline (day, name, subject, total)
  select p_day, a.name, subj.subject,
         greatest(0, (case when subj.subject = 'all'
                           then public.onyx_progress_points(a.data)
                           else public.onyx_subject_points(a.data, subj.subject) end)
                     - coalesce((select sum(l.pts) from public.points_ledger l
                                  where l.name = a.name and l.at >= v_from
                                    and l.id not like '%:seed82-%'
                                    and l.id not like '%:adj82-%'
                                    and l.id not like '%:seed%'
                                    and (subj.subject = 'all' or l.subject = subj.subject)), 0))::int
  from (
    select s.name as name, coalesce(p.data, '{}'::jsonb) as data
      from public.students s left join public.progress p on p.name = s.name
    union all
    select case ap.aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else ap.aid end,
           ap.data
      from public.admin_progress ap
  ) a
  cross join (select unnest(array['all','programming','cs','is','physics',
                                   'calculus','math','english']) as subject) subj
  on conflict (day, name, subject) do nothing;
end $$;
revoke execute on function public.onyx_snapshot_baseline(date) from public, anon, authenticated;

-- Hourly capture so a baseline exists even if nobody opens the board
-- (best effort: if pg_cron is unavailable the lazy capture still works).
do $$ begin
  begin create extension if not exists pg_cron;
  exception when others then null; end;
  begin perform cron.schedule('onyx-midnight-baseline', '5 * * * *',
    'select public.onyx_snapshot_baseline((now() at time zone ''Africa/Cairo'')::date)');
  exception when others then null; end;
end $$;

-- One-time seed for today, 2026-12-26: first capture everyone by the
-- derivation above (preserves every other account's current daily),
-- then set the printed-yesterday top 10 to their exact PDF totals.
select public.onyx_snapshot_baseline(date '2026-12-26');
insert into public.points_baseline (day, name, subject, total) values
  (date '2026-12-26', 'السماحي', 'all', 2030),
  (date '2026-12-26', 'Mazen Waled Kandil', 'all', 1440),
  (date '2026-12-26', 'زياد', 'all', 1410),
  (date '2026-12-26', 'حسن لهله', 'all', 390),
  (date '2026-12-26', 'محمد صميده', 'all', 260),
  (date '2026-12-26', 'طاهر رضوان', 'all', 110),
  (date '2026-12-26', 'آية', 'all', 90),
  (date '2026-12-26', 'كيرلس هانى', 'all', 70),
  (date '2026-12-26', 'Abdalrhman', 'all', 50),
  (date '2026-12-26', 'عبدالرحمن', 'all', 40),
  (date '2026-12-26', 'Youseef', 'all', 60),
  (date '2026-12-26', 'Naglaa', 'all', 20),
  (date '2026-12-26', '𝓢𝓱𝓪𝓱𝓸𝓭𝓪 ♡', 'all', 20)
on conflict (day, name, subject) do nothing; -- v132: never rewrite a captured baseline on re-run

-- Points sync also captures today's baseline (before the new rows land,
-- derivation subtracts dated rows, so order does not matter).
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  perform public.onyx_snapshot_baseline((now() at time zone 'Africa/Cairo')::date);
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  perform public.onyx_snapshot_baseline((now() at time zone 'Africa/Cairo')::date);
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- Leaderboard: a period starting at a Cairo midnight on/after
-- 2026-12-26 (daily, and weekly/monthly from their next period) is
-- computed total minus the stored midnight baseline -- exact, no leak,
-- no loss. Older period starts keep the v117 calculation.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_day date := (p_from at time zone 'Africa/Cairo')::date;
  v_baseline boolean := p_from = (v_day::timestamp at time zone 'Africa/Cairo')
                        and v_day >= date '2026-12-26';
  v_result jsonb;
begin
  if v_baseline then
    perform public.onyx_snapshot_baseline(v_day);
  end if;
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
    into v_result
  from (
    select a.name as name,
           (case when v_baseline and b.total is not null
                 then least(a.computed, greatest(0, a.computed - b.total))
                 else least(a.computed, greatest(0, coalesce(l.period_pts, 0)
                   + case when p_from <= timestamptz '2026-12-24 00:00:00+02'
                          then greatest(0, a.computed - coalesce(l.dated_all, 0))
                          else 0 end))
            end)::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join public.points_baseline b
      on v_baseline and b.day = v_day and b.name = a.name and b.subject = p_subject
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where at > 'epoch'::timestamptz
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as dated_all
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t;
  return v_result;
end $$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;

-- ===================== v120: admin daily-board by date =====================
-- Edit 120: Abouda (admin panel) picks a date and sees that day's daily
-- leaderboard. Exact by construction from 2026-12-26 on: a day's points
-- = baseline(next Cairo midnight) - baseline(that Cairo midnight), and
-- the result is frozen into daily_board the first time it is archived
-- (lazily on view + a daily pg_cron job), so later merges/resets can
-- never rewrite a past day. Today = computed total - baseline(today),
-- the same figure as the live daily board.
-- 2026-12-24/25 predate the baseline table, so they are reconstructed
-- once, here: genuine earning on the 25th is rebuilt from each
-- account's progress ledger with the exact v116 chain test (continuous
-- small from->to steps at a human rate; merge-leak jumps fail it), and
-- the 24th = the account's exact total through the 25th (its seeded /
-- derived 2026-12-26 midnight baseline) minus that genuine 25th. So
-- 24th + 25th always equals the exact total earned through the 25th:
-- nothing lost, nothing invented; only the split between the two days
-- rests on the ledger evidence. Totals/progress/stars untouched.
create table if not exists public.daily_board (
  day date not null,
  name text not null,
  subject text not null,
  pts int not null,
  source text not null,
  created_at timestamptz not null default now(),
  primary key (day, name, subject)
);
alter table public.daily_board enable row level security;
revoke all on public.daily_board from anon, authenticated;

-- Freeze one past day (>= 2026-12-26) from the midnight baselines.
create or replace function public.onyx_archive_day(p_day date)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_today date := (now() at time zone 'Africa/Cairo')::date;
begin
  if p_day < date '2026-12-26' or p_day >= v_today then return; end if;
  if exists (select 1 from public.daily_board where day = p_day) then return; end if;
  perform public.onyx_snapshot_baseline(p_day);
  perform public.onyx_snapshot_baseline(p_day + 1);
  insert into public.daily_board (day, name, subject, pts, source)
  select p_day, b.name, b.subject,
         greatest(0, coalesce(n.total, b.total) - b.total), 'baseline'
    from public.points_baseline b
    left join public.points_baseline n
      on n.day = p_day + 1 and n.name = b.name and n.subject = b.subject
   where b.day = p_day
  on conflict (day, name, subject) do nothing;
end $$;
revoke execute on function public.onyx_archive_day(date) from public, anon, authenticated;

-- Daily freeze of yesterday (best effort; lazy archive on view covers
-- it if pg_cron is unavailable). 00:10 UTC = 02:10 Cairo, safely past
-- Cairo midnight in both seasons.
do $$ begin
  begin perform cron.schedule('onyx-archive-daily-board', '10 0 * * *',
    'select public.onyx_archive_day(((now() at time zone ''Africa/Cairo'')::date) - 1)');
  exception when others then null; end;
end $$;

-- One-time reconstruction of 2026-12-24 and 2026-12-25 (see header).
with raw as (
  select p.name as name, e as e
    from public.progress p,
         jsonb_array_elements(case when jsonb_typeof(p.data->'big'->'ledger')='array' then p.data->'big'->'ledger' else '[]'::jsonb end) e
  union all
  select case ap.aid when 'elsamahy' then 'السماحي'
                     when 'yassmen' then 'ياسمين'
                     when 'elhalawany' then 'الحلواني' else ap.aid end,
         e
    from public.admin_progress ap,
         jsonb_array_elements(case when jsonb_typeof(ap.data->'big'->'ledger')='array' then ap.data->'big'->'ledger' else '[]'::jsonb end) e
),
entries as (
  select name, e->>'id' as id, e->>'subject' as subject,
         (e->>'pts')::int as pts, (e->>'t')::bigint as t_ms
    from raw
   where e->>'id' is not null and e->>'subject' is not null
     and coalesce(e->>'pts','') ~ '^-?[0-9]+$'
     and coalesce(e->>'t','') ~ '^[0-9]+$'
),
anchor as (
  select name, subject, sum(pts) as base
    from entries
   where (id like 'seed82-%')
      or (t_ms > 0 and t_ms < extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
          and id not like 'adj82-%' and id not like 'seed%')
   group by name, subject
),
cand as (
  select en.name, en.id, en.subject, en.pts, en.t_ms,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[1]::int as frm,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[2]::int as too,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[3] as day
    from entries en
   where en.id ~ '^d-[a-z]+--?[0-9]+--?[0-9]+-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     and en.t_ms >= extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
     and abs(en.pts) between 1 and 60
),
valid as (
  select * from cand
   where too - frm = pts
     and day = to_char(to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo','YYYY-MM-DD')
),
marked as (
  select v.*,
         lag(v.too) over w as prev_too,
         case when lag(v.too) over w is distinct from v.frm then 1 else 0 end as is_break
    from valid v
  window w as (partition by v.name, v.subject order by v.t_ms, v.frm)
),
chained as (
  select m.*,
         sum(m.is_break) over (partition by m.name, m.subject
                               order by m.t_ms, m.frm
                               rows between unbounded preceding and current row) as run_id
    from marked m
),
runs as (
  select name, subject, run_id, count(*) as n, sum(pts) as run_pts,
         min(frm) filter (where prev_too is distinct from frm) as first_frm,
         (max(t_ms) - min(t_ms)) / 60000.0 as minutes
    from chained
   group by name, subject, run_id
),
genuine_runs as (
  select r.name, r.subject, r.run_id
    from runs r
    left join anchor a on a.name = r.name and a.subject = r.subject
   where (r.n >= 3 and r.run_pts <= 60 + 150 * r.minutes)
      or (r.n < 3 and r.run_pts between 1 and 120
          and r.first_frm = coalesce(a.base, 0))
),
genuine as (
  select c.name, c.subject, c.pts,
         (to_timestamp(c.t_ms/1000.0) at time zone 'Africa/Cairo')::date as day
    from chained c
    join genuine_runs g
      on g.name = c.name and g.subject = c.subject and g.run_id = c.run_id
  union all
  select name, subject, pts,
         (to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo')::date
    from entries
   where id ~ '^bonus-daily-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     and subject = 'bonus' and pts between 1 and 50
     and substring(id from 13) =
         to_char(to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo','YYYY-MM-DD')
),
genuine25 as (
  -- per subject, plus 'all' = every subject + daily-challenge bonus
  select name, subject, sum(pts)::int as pts
    from genuine where day = date '2026-12-25' group by name, subject
  union all
  select name, 'all', sum(pts)::int
    from genuine where day = date '2026-12-25' group by name
)
insert into public.daily_board (day, name, subject, pts, source)
select d.day, b.name, b.subject,
       case when d.day = date '2026-12-25'
            then least(b.total, greatest(0, coalesce(g.pts, 0)))
            else b.total - least(b.total, greatest(0, coalesce(g.pts, 0))) end,
       'reconstructed'
  from public.points_baseline b
  cross join (select unnest(array[date '2026-12-24', date '2026-12-25']) as day) d
  left join genuine25 g on g.name = b.name and g.subject = b.subject
 where b.day = date '2026-12-26'
on conflict (day, name, subject) do nothing;

-- Admin-only: that day's daily board (all subjects or one subject).
create or replace function public.onyx_daily_board(
  p_aid text, p_token text, p_day date, p_subject text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_today date := (now() at time zone 'Africa/Cairo')::date;
  v_subject text := coalesce(nullif(p_subject, ''), 'all');
  v_rows jsonb;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  if p_day is null or p_day < date '2026-12-24' or p_day > v_today then
    return jsonb_build_object('day', p_day, 'source', 'none', 'rows', '[]'::jsonb);
  end if;
  if p_day = v_today then
    perform public.onyx_snapshot_baseline(v_today);
    select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.name), '[]'::jsonb)
      into v_rows
    from (
      select a.name as name,
             least(a.computed, greatest(0, a.computed - coalesce(b.total, a.computed)))::int as pts,
             a.computed as computed, a.avatar as avatar
        from (
          select s.name as name,
                 case when v_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                      else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), v_subject) end as computed,
                 p.data->'big'->>'avatar' as avatar
            from public.students s
            left join public.progress p on p.name = s.name
          union all
          select case ap.aid when 'elsamahy' then 'السماحي'
                             when 'yassmen' then 'ياسمين'
                             when 'elhalawany' then 'الحلواني' else ap.aid end,
                 case when v_subject = 'all' then public.onyx_progress_points(ap.data)
                      else public.onyx_subject_points(ap.data, v_subject) end,
                 ap.data->'big'->>'avatar'
            from public.admin_progress ap
        ) a
        left join public.points_baseline b
          on b.day = v_today and b.name = a.name and b.subject = v_subject
       where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
       order by pts desc, a.name
       limit 200
    ) t;
    return jsonb_build_object('day', p_day, 'source', 'today', 'rows', v_rows);
  end if;
  perform public.onyx_archive_day(p_day);
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.name), '[]'::jsonb)
    into v_rows
  from (
    select d.name as name, d.pts as pts,
           coalesce((select p.data->'big'->>'avatar' from public.progress p where p.name = d.name),
                    (select ap.data->'big'->>'avatar' from public.admin_progress ap
                      where case ap.aid when 'elsamahy' then 'السماحي'
                                        when 'yassmen' then 'ياسمين'
                                        when 'elhalawany' then 'الحلواني' else ap.aid end = d.name)) as avatar
      from public.daily_board d
     where d.day = p_day and d.subject = v_subject
       and d.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
     order by d.pts desc, d.name
     limit 200
  ) t;
  return jsonb_build_object('day', p_day,
    'source', case when p_day < date '2026-12-26' then 'reconstructed' else 'baseline' end,
    'rows', v_rows);
end $$;
revoke execute on function public.onyx_daily_board(text,text,date,text) from public;
grant execute on function public.onyx_daily_board(text,text,date,text) to anon, authenticated;

-- ===================== Edit 129: unique device code =====================
-- Remove legacy model fingerprints: they collide across identical
-- phones and only ever blocked real students. Account, progress,
-- points and dev2- claims are untouched. Re-running deletes nothing
-- new (only non-dev2 rows match).
delete from public.device_accounts
 where device !~ '^dev2-[0-9a-f]{32}$';

alter table public.students add column if not exists created_at timestamptz not null default now();

-- Claim this device for a FRESHLY created account; refuse a 3rd fresh
-- account on the same device code. Existing accounts (created more
-- than an hour ago) always pass and are not recorded, so logging in
-- on any phone can never be blocked by other people's accounts.
create or replace function public.onyx_device_claim(p_name text, p_token text, p_device text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_created timestamptz;
begin
  if not public.onyx_student_ok(p_name, p_token) then
    return jsonb_build_object('status','auth');
  end if;
  -- old model fingerprint (pre-129 page): ignore, never limit/store
  if p_device is null or p_device !~ '^dev2-[0-9a-f]{32}$' then
    return jsonb_build_object('status','legacy');
  end if;
  if exists (select 1 from public.device_accounts
              where device = p_device and name = p_name) then
    return jsonb_build_object('status','ok');
  end if;
  select created_at into v_created from public.students where name = p_name;
  if v_created is null or v_created < now() - interval '1 hour' then
    return jsonb_build_object('status','existing');
  end if;
  -- serialize claims for this device so two simultaneous fresh
  -- registrations cannot both slip past the count check
  perform pg_advisory_xact_lock(hashtext('onyx-device:' || p_device));
  if exists (select 1 from public.device_accounts
              where device = p_device and name = p_name) then
    return jsonb_build_object('status','ok');
  end if;
  select count(*) into n from public.device_accounts where device = p_device;
  if n >= 2 then return jsonb_build_object('status','limit'); end if;
  insert into public.device_accounts (device, name) values (p_device, p_name)
  on conflict do nothing;
  return jsonb_build_object('status','ok');
end $$;
revoke execute on function public.onyx_device_claim(text,text,text) from public;
grant execute on function public.onyx_device_claim(text,text,text) to anon, authenticated;

-- Admin reset also frees the account's device slot, so a recreated
-- account is judged fresh instead of matching its old claim row.
create or replace function public.onyx_admin_reset_user(p_aid text, p_token text, p_name text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  delete from public.progress where name = p_name;
  delete from public.student_sessions where name = p_name;
  delete from public.device_accounts where name = p_name;
  delete from public.students where name = p_name;
  get diagnostics n = row_count;
  return n > 0;
end $$;
revoke execute on function public.onyx_admin_reset_user(text, text, text) from public;
grant execute on function public.onyx_admin_reset_user(text, text, text) to anon, authenticated;

-- ================= Edit 130: existing accounts count too =================
-- The page sends this browser's known account list (p_known). Seed
-- those names (only ones that really exist in students) onto this
-- device code, record the current account, and refuse only a FRESH
-- account when the device already holds 2 others. Existing logins
-- always pass and are recorded, so old accounts occupy their slots
-- and nobody gets 2 old + 2 new. Seeding can only fill the caller's
-- own device code, never block the named account anywhere else.
create or replace function public.onyx_device_claim(p_name text, p_token text, p_device text, p_known text[])
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_created timestamptz;
begin
  if not public.onyx_student_ok(p_name, p_token) then
    return jsonb_build_object('status','auth');
  end if;
  if p_device is null or p_device !~ '^dev2-[0-9a-f]{32}$' then
    return jsonb_build_object('status','legacy');
  end if;
  -- serialize seeding + counting for this device
  perform pg_advisory_xact_lock(hashtext('onyx-device:' || p_device));
  if p_known is not null then
    insert into public.device_accounts (device, name)
    select p_device, s.name
      from (select distinct on (k) k
              from unnest(p_known[1:20]) with ordinality as u(k, ord)
             order by k, ord) d
      join public.students s on s.name = d.k
    on conflict do nothing;
  end if;
  if exists (select 1 from public.device_accounts
              where device = p_device and name = p_name) then
    return jsonb_build_object('status','ok');
  end if;
  select count(*) into n from public.device_accounts
   where device = p_device and name <> p_name;
  select created_at into v_created from public.students where name = p_name;
  if n >= 2 and v_created is not null
     and v_created >= now() - interval '1 hour' then
    return jsonb_build_object('status','limit');
  end if;
  insert into public.device_accounts (device, name) values (p_device, p_name)
  on conflict do nothing;
  return jsonb_build_object('status',
    case when v_created is not null and v_created >= now() - interval '1 hour'
         then 'ok' else 'existing' end);
end $$;
revoke execute on function public.onyx_device_claim(text,text,text,text[]) from public;
grant execute on function public.onyx_device_claim(text,text,text,text[]) to anon, authenticated;

-- Old (pre-130) pages call the 3-arg form: route them through the
-- same logic with no known list, so their existing logins still
-- occupy slots and a fresh 3rd account is still refused.
create or replace function public.onyx_device_claim(p_name text, p_token text, p_device text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
begin
  return public.onyx_device_claim(p_name, p_token, p_device, '{}'::text[]);
end $$;
revoke execute on function public.onyx_device_claim(text,text,text) from public;
grant execute on function public.onyx_device_claim(text,text,text) to anon, authenticated;


-- ===================== v132: exam points by difficulty =====================
-- Edit 132 (2026-12-26): Abouda's final rule -- in an exam, each correct
-- answer earns by its difficulty: easy 5, medium 10, hard 20. The client
-- stores the earned total as pts on the exam record; the server sums
-- those. Records without pts (exams taken before edit 132) keep the old
-- flat 50, so totals/stars/baselines do not move retroactively and no
-- baseline adjustment is needed. pts is clamped to 0..1200 (60 hard).

create or replace function public.onyx_progress_points(p_data jsonb)
returns int language sql immutable set search_path = public, extensions as $$
  select coalesce((select count(*)::int * 10 from jsonb_each(
            case when jsonb_typeof(p_data->'ans') = 'object' then p_data->'ans'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb), 0)
       + coalesce((select count(*)::int * 20 from jsonb_each(
            case when jsonb_typeof(p_data->'done') = 'object' then p_data->'done'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb), 0)
       + coalesce((select sum(case when e->>'pts' ~ '^[0-9]+$'
                                    then least((e->>'pts')::int, 1200)
                                    else 50 end)::int
                     from jsonb_array_elements(
                       case when jsonb_typeof(p_data->'exams') = 'array'
                            then p_data->'exams' else '[]'::jsonb end) e), 0)
       + coalesce(case when p_data->'big'->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                       then (p_data->'big'->>'bonus')::numeric end, 0)::int
$$;

create or replace function public.onyx_subject_points(p_data jsonb, p_subject text)
returns int language sql immutable set search_path = public, extensions as $$
  select coalesce((select count(*)::int * 10 from jsonb_each(
            case when jsonb_typeof(p_data->'ans') = 'object' then p_data->'ans'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb and key like p_subject || 'q%'), 0)
       + coalesce((select count(*)::int * 20 from jsonb_each(
            case when jsonb_typeof(p_data->'done') = 'object' then p_data->'done'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb
            and key ~ ('^' || p_subject || '[0-9]+$')), 0)
       + coalesce((select sum(case when e->>'pts' ~ '^[0-9]+$'
                                    then least((e->>'pts')::int, 1200)
                                    else 50 end)::int
                     from jsonb_array_elements(
                       case when jsonb_typeof(p_data->'exams') = 'array'
                            then p_data->'exams' else '[]'::jsonb end) e
                    where e->>'subject' = p_subject), 0)
$$;

-- Points sync: trust dated d132- deltas up to 1200 (one full hard exam)
-- as well as the older d115- deltas up to 60; anything else stays epoch.
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  perform public.onyx_snapshot_baseline((now() at time zone 'Africa/Cairo')::date);
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when ((e->>'id') like 'd115-%' and (e->>'pts')::int <= 60)
                   or ((e->>'id') like 'd132-%' and (e->>'pts')::int <= 1200)
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  perform public.onyx_snapshot_baseline((now() at time zone 'Africa/Cairo')::date);
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when ((e->>'id') like 'd115-%' and (e->>'pts')::int <= 60)
                   or ((e->>'id') like 'd132-%' and (e->>'pts')::int <= 1200)
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;


-- ===================== v149: Friday week + monthly on the 25th =====================
-- Edit 149 (2026-12-28): weekly runs Friday 00:00 Cairo to Friday,
-- monthly renews on the 25th 00:00 Cairo each month. Current week and
-- current month both start Friday 2026-12-25, so seed that midnight
-- baseline exactly: baseline(26th) minus the reconstructed 25th daily
-- board. No points lost, no zeroing. Future Fridays/25ths are captured
-- by the existing hourly/lazy baseline snapshot.
insert into public.points_baseline (day, name, subject, total)
select date '2026-12-25', b.name, b.subject,
       greatest(0, b.total - coalesce(d.pts, 0))
  from public.points_baseline b
  left join public.daily_board d
    on d.day = date '2026-12-25' and d.name = b.name and d.subject = b.subject
 where b.day = date '2026-12-26'
on conflict (day, name, subject) do nothing;

-- Leaderboard baseline periods now start 2026-12-25 (was 26th).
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


-- ===================== v31: merged progress =====================

create table if not exists public.progress (
  name text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;

create table if not exists public.admin_progress (
  aid text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.admin_progress enable row level security;

-- Union-merge two progress blobs. New wins per key; nothing is dropped
-- unless the client explicitly asked to shrink (reset button).
create or replace function public.onyx_merge_progress(p_old jsonb, p_new jsonb)
returns jsonb language plpgsql immutable set search_path = public, extensions as $$
declare
  o jsonb := case when jsonb_typeof(p_old) = 'object' then p_old else '{}'::jsonb end;
  n jsonb := case when jsonb_typeof(p_new) = 'object' then p_new else '{}'::jsonb end;
  r jsonb; k text; v jsonb; ob jsonb; nb jsonb; big jsonb;
begin
  if n->'__allowShrink' = 'true'::jsonb then
    return n - '__allowShrink';
  end if;
  n := n - '__allowShrink';
  r := o || n;
  foreach k in array array['ans','done','pick'] loop
    r := jsonb_set(r, array[k],
      coalesce(case when jsonb_typeof(o->k) = 'object' then o->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->k) = 'object' then n->k end, '{}'::jsonb));
  end loop;
  -- pos: union, newer "at" wins per key
  v := coalesce(case when jsonb_typeof(o->'pos') = 'object' then o->'pos' end, '{}'::jsonb);
  for k, big in select key, value from jsonb_each(
      coalesce(case when jsonb_typeof(n->'pos') = 'object' then n->'pos' end, '{}'::jsonb)) loop
    if not (v ? k)
       or coalesce(case when big->>'at' ~ '^[0-9]+$' then (big->>'at')::bigint end, 0)
          >= coalesce(case when (v->k)->>'at' ~ '^[0-9]+$'
                            then ((v->k)->>'at')::bigint end, 0) then
      v := jsonb_set(v, array[k], big);
    end if;
  end loop;
  r := jsonb_set(r, array['pos'], v);
  -- exams: union by subject|at|score|total, new copy wins
  select coalesce(jsonb_agg(e order by e->>'subject', e->>'at'), '[]'::jsonb) into v
  from (select distinct on (key) e from (
          select 1 as src, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','') as key
          from jsonb_array_elements(
            case when jsonb_typeof(o->'exams') = 'array' then o->'exams' else '[]'::jsonb end) e
          union all
          select 2, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','')
          from jsonb_array_elements(
            case when jsonb_typeof(n->'exams') = 'array' then n->'exams' else '[]'::jsonb end) e
        ) s order by key, src desc) t;
  r := jsonb_set(r, array['exams'], v);
  -- examWrong: union per subject; lastExamQ: shallow union
  v := '{}'::jsonb;
  for k in select distinct key from (
      select key from jsonb_each(coalesce(case when jsonb_typeof(o->'examWrong') = 'object'
        then o->'examWrong' end, '{}'::jsonb))
      union
      select key from jsonb_each(coalesce(case when jsonb_typeof(n->'examWrong') = 'object'
        then n->'examWrong' end, '{}'::jsonb))) s loop
    v := jsonb_set(v, array[k], coalesce((
      select jsonb_agg(distinct x) from (
        select x from jsonb_array_elements(
          case when jsonb_typeof((o->'examWrong')->k) = 'array'
               then (o->'examWrong')->k else '[]'::jsonb end) x
        union
        select x from jsonb_array_elements(
          case when jsonb_typeof((n->'examWrong')->k) = 'array'
               then (n->'examWrong')->k else '[]'::jsonb end) x) u), '[]'::jsonb));
  end loop;
  if v <> '{}'::jsonb then r := jsonb_set(r, array['examWrong'], v); end if;
  if o ? 'lastExamQ' or n ? 'lastExamQ' then
    r := jsonb_set(r, array['lastExamQ'],
      coalesce(case when jsonb_typeof(o->'lastExamQ') = 'object' then o->'lastExamQ' end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->'lastExamQ') = 'object' then n->'lastExamQ' end, '{}'::jsonb));
  end if;
  -- big: shallow union + sub-unions, bonus keeps the max
  ob := coalesce(case when jsonb_typeof(o->'big') = 'object' then o->'big' end, '{}'::jsonb);
  nb := coalesce(case when jsonb_typeof(n->'big') = 'object' then n->'big' end, '{}'::jsonb);
  big := ob || nb;
  foreach k in array array['notes','flashKnown'] loop
    big := jsonb_set(big, array[k],
      coalesce(case when jsonb_typeof(ob->k) = 'object' then ob->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(nb->k) = 'object' then nb->k end, '{}'::jsonb));
  end loop;
  select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into v from (
    select x from jsonb_array_elements(
      case when jsonb_typeof(ob->'days') = 'array' then ob->'days' else '[]'::jsonb end) x
    union
    select x from jsonb_array_elements(
      case when jsonb_typeof(nb->'days') = 'array' then nb->'days' else '[]'::jsonb end) x) u;
  big := jsonb_set(big, array['days'], v);
  foreach k in array array['ledger','rooms','challenges'] loop
    select coalesce(jsonb_agg(e), '[]'::jsonb) into v
    from (select distinct on (key) e from (
            select 1 as src, e, coalesce(e->>'id', e::text) as key
            from jsonb_array_elements(
              case when jsonb_typeof(ob->k) = 'array' then ob->k else '[]'::jsonb end) e
            union all
            select 2, e, coalesce(e->>'id', e::text)
            from jsonb_array_elements(
              case when jsonb_typeof(nb->k) = 'array' then nb->k else '[]'::jsonb end) e
          ) s order by key, src desc) t;
    big := jsonb_set(big, array[k], v);
  end loop;
  big := jsonb_set(big, array['bonus'], to_jsonb(greatest(
    coalesce(case when ob->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (ob->>'bonus')::numeric end, 0),
    coalesce(case when nb->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (nb->>'bonus')::numeric end, 0))));
  r := jsonb_set(r, array['big'], big);
  return r;
end $$;

-- Student save: merge with the stored row, return the merged progress.
-- (Return type changes boolean -> jsonb, so drop the old function first.)
drop function if exists public.onyx_save_progress(text, text, jsonb);
create function public.onyx_save_progress(p_name text, p_token text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare merged jsonb;
begin
  if not public.onyx_student_ok(p_name, p_token) then return null; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object'
     or pg_column_size(p_data) > 500000 then return null; end if;
  insert into public.progress (name, data, updated_at)
  values (p_name, p_data - '__allowShrink', now())
  on conflict (name) do update
    set data = public.onyx_merge_progress(public.progress.data, p_data),
        updated_at = now()
  returning data into merged;
  return merged;
end $$;

-- Admin progress: same merge, keyed by admin id, admin token required.
create or replace function public.onyx_admin_save_progress(p_aid text, p_token text, p_data jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare merged jsonb;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  if p_data is null or jsonb_typeof(p_data) <> 'object'
     or pg_column_size(p_data) > 500000 then return null; end if;
  insert into public.admin_progress (aid, data, updated_at)
  values (p_aid, p_data - '__allowShrink', now())
  on conflict (aid) do update
    set data = public.onyx_merge_progress(public.admin_progress.data, p_data),
        updated_at = now()
  returning data into merged;
  return merged;
end $$;

create or replace function public.onyx_admin_progress(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return coalesce((select data from public.admin_progress where aid = p_aid), '{}'::jsonb);
end $$;

-- Counts for the PRIMARY ADMIN only: verify admin + student restores.
create or replace function public.onyx_admin_progress_counts(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return jsonb_build_object(
    'admins', coalesce((select jsonb_agg(jsonb_build_object(
        'aid', aid,
        'ans', (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'ans') = 'object' then data->'ans' else '{}'::jsonb end)),
        'done', (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'done') = 'object' then data->'done' else '{}'::jsonb end)),
        'pick', (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'pick') = 'object' then data->'pick' else '{}'::jsonb end)),
        'exams', case when jsonb_typeof(data->'exams') = 'array'
                      then jsonb_array_length(data->'exams') else 0 end,
        'updated_at', updated_at) order by aid)
      from public.admin_progress), '[]'::jsonb),
    'students_top', coalesce((select jsonb_agg(row_to_json(t)::jsonb) from (
        select name,
          (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'ans') = 'object' then data->'ans' else '{}'::jsonb end)) as ans,
          (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'done') = 'object' then data->'done' else '{}'::jsonb end)) as done,
          (select count(*) from jsonb_object_keys(case when jsonb_typeof(data->'pick') = 'object' then data->'pick' else '{}'::jsonb end)) as pick,
          updated_at
        from public.progress
        order by ans desc limit 50) t), '[]'::jsonb));
end $$;

revoke execute on function public.onyx_merge_progress(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function public.onyx_save_progress(text, text, jsonb) from public;
revoke execute on function public.onyx_admin_save_progress(text, text, jsonb) from public;
revoke execute on function public.onyx_admin_progress(text, text) from public;
revoke execute on function public.onyx_admin_progress_counts(text, text) from public;
grant execute on function public.onyx_save_progress(text, text, jsonb) to anon, authenticated;
grant execute on function public.onyx_admin_save_progress(text, text, jsonb) to anon, authenticated;
grant execute on function public.onyx_admin_progress(text, text) to anon, authenticated;
grant execute on function public.onyx_admin_progress_counts(text, text) to anon, authenticated;

revoke all on public.progress, public.admin_progress from anon, authenticated;

-- ===================== v32: multi-device sync =====================

create table if not exists public.student_sessions (
  name text not null,
  token_hash text not null,
  exp timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (name, token_hash)
);
alter table public.student_sessions enable row level security;

create table if not exists public.admin_sessions (
  aid text not null,
  token_hash text not null,
  exp timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (aid, token_hash)
);
alter table public.admin_sessions enable row level security;

-- A token is valid if it is the legacy single session OR any live
-- per-device session, so phone + laptop stay logged in together.
create or replace function public.onyx_student_ok(p_name text, p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as
$$ select coalesce((select session_hash = public.onyx_sha(p_token) and session_exp > now()
                    from public.students where name = p_name), false)
        or exists (select 1 from public.student_sessions
                   where name = p_name and token_hash = public.onyx_sha(p_token)
                     and exp > now()) $$;

create or replace function public.onyx_admin_ok(p_aid text, p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as
$$ select coalesce((select session_hash = public.onyx_sha(p_token) and session_exp > now()
                    from public.admins where id = p_aid), false)
        or exists (select 1 from public.admin_sessions
                   where aid = p_aid and token_hash = public.onyx_sha(p_token)
                     and exp > now()) $$;

-- Login: same contract as hardening, but adds a device session instead of
-- invalidating the other devices. Still returns server progress so the
-- client merges it BEFORE first render, then pushes the union back.
create or replace function public.onyx_login(p_name text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.students%rowtype; tok text; prog jsonb;
begin
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_password is null or length(p_password) < 6 then
    return jsonb_build_object('status','invalid');
  end if;
  insert into public.students (name, pass_hash)
  values (p_name, public.onyx_sha(p_password))
  on conflict (name) do nothing;
  select * into r from public.students where name = p_name;
  if r.pass_hash is null then return jsonb_build_object('status','cancelled'); end if;
  if r.pass_hash <> public.onyx_sha(p_password) then
    return jsonb_build_object('status','wrong');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.students
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where name = p_name;
  delete from public.student_sessions where name = p_name and exp <= now();
  insert into public.student_sessions (name, token_hash, exp)
  values (p_name, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  select data into prog from public.progress where name = p_name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog);
end $$;

create or replace function public.onyx_admin_login(p_aid text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.admins%rowtype; tok text;
begin
  select * into r from public.admins where id = p_aid;
  if not found or r.pass_hash <> public.onyx_sha('onyx-admin:' || p_aid || ':' || coalesce(p_password,'')) then
    return jsonb_build_object('status','wrong');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.admins
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where id = p_aid;
  delete from public.admin_sessions where aid = p_aid and exp <= now();
  insert into public.admin_sessions (aid, token_hash, exp)
  values (p_aid, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  return jsonb_build_object('status','ok','token',tok);
end $$;

-- Student pull outside login (startup / focus / periodic sync).
create or replace function public.onyx_get_progress(p_name text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return null; end if;
  return coalesce((select data from public.progress where name = p_name), '{}'::jsonb);
end $$;

-- Recovery / admin reset must kill EVERY device session (as hardening did
-- for the single session), now including the per-device ones.
create or replace function public.onyx_recover(p_name text, p_code text, p_new_password text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if p_new_password is null or length(p_new_password) < 6 then return false; end if;
  update public.students
     set pass_hash = public.onyx_sha(p_new_password),
         reset_hash = null, reset_exp = null, session_hash = null, session_exp = null
   where name = p_name
     and reset_hash = public.onyx_sha('onyx-reset:' || p_name || ':' || p_code)
     and reset_exp > now();
  get diagnostics n = row_count;
  if n > 0 then delete from public.student_sessions where name = p_name; end if;
  return n > 0;
end $$;

create or replace function public.onyx_admin_issue_reset(p_aid text, p_token text, p_name text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare code text; n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  code := lpad(floor(random() * 1000000)::int::text, 6, '0');
  update public.students
     set pass_hash = null,
         reset_hash = public.onyx_sha('onyx-reset:' || p_name || ':' || code),
         reset_exp = now() + interval '48 hours',
         session_hash = null, session_exp = null
   where name = p_name;
  get diagnostics n = row_count;
  if n = 0 then return null; end if;
  delete from public.student_sessions where name = p_name;
  return code;
end $$;

create or replace function public.onyx_admin_reset_user(p_aid text, p_token text, p_name text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  delete from public.progress where name = p_name;
  delete from public.student_sessions where name = p_name;
  delete from public.students where name = p_name;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke execute on function public.onyx_login(text, text) from public;
revoke execute on function public.onyx_admin_login(text, text) from public;
revoke execute on function public.onyx_get_progress(text, text) from public;
revoke execute on function public.onyx_recover(text, text, text) from public;
revoke execute on function public.onyx_admin_issue_reset(text, text, text) from public;
revoke execute on function public.onyx_admin_reset_user(text, text, text) from public;
grant execute on function public.onyx_login(text, text) to anon, authenticated;
grant execute on function public.onyx_admin_login(text, text) to anon, authenticated;
grant execute on function public.onyx_get_progress(text, text) to anon, authenticated;
grant execute on function public.onyx_recover(text, text, text) to anon, authenticated;
grant execute on function public.onyx_admin_issue_reset(text, text, text) to anon, authenticated;
grant execute on function public.onyx_admin_reset_user(text, text, text) to anon, authenticated;

revoke all on public.student_sessions, public.admin_sessions from anon, authenticated;

-- ===================== v33: rooms leaderboard (average) =====================

create table if not exists public.rooms (
  code text primary key,
  name text not null,
  created_at timestamptz not null default now()
);
alter table public.rooms enable row level security;

create table if not exists public.room_members (
  code text not null references public.rooms(code) on delete cascade,
  name text not null,
  joined_at timestamptz not null default now(),
  primary key (code, name)
);
alter table public.room_members enable row level security;

-- Same points formula as the client: right*10 + done*20 + exams*50 + bonus.
create or replace function public.onyx_progress_points(p_data jsonb)
returns int language sql immutable set search_path = public, extensions as $$
  select coalesce((select count(*)::int * 10 from jsonb_each(
            case when jsonb_typeof(p_data->'ans') = 'object' then p_data->'ans'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb), 0)
       + coalesce((select count(*)::int * 20 from jsonb_each(
            case when jsonb_typeof(p_data->'done') = 'object' then p_data->'done'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb), 0)
       + case when jsonb_typeof(p_data->'exams') = 'array'
              then jsonb_array_length(p_data->'exams') * 50 else 0 end
       + coalesce(case when p_data->'big'->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                       then (p_data->'big'->>'bonus')::numeric end, 0)::int
$$;

create or replace function public.onyx_member_points(p_name text)
returns int language sql stable security definer set search_path = public, extensions as $$
  select coalesce(
    (select public.onyx_progress_points(data) from public.progress where name = p_name),
    (select public.onyx_progress_points(data) from public.admin_progress
      where aid = case lower(trim(p_name))
        when 'السماحي' then 'elsamahy' when 'elsamahy' then 'elsamahy'
        when 'el-samahy' then 'elsamahy' when 'el samahy' then 'elsamahy'
        when 'eng el-samahy' then 'elsamahy'
        when 'ياسمين' then 'yassmen' when 'ياسمين عطية' then 'yassmen'
        when 'yassmen' then 'yassmen' when 'yassmen atiya' then 'yassmen'
        when 'الحلواني' then 'elhalawany' when 'elhalawany' then 'elhalawany'
        when 'el-halawany' then 'elhalawany' when 'el halawany' then 'elhalawany'
        when 'eng el-halawany' then 'elhalawany'
        else '' end),
    0)
$$;

-- Create/join a room centrally. Student or admin token; the room code is
-- derived from the room name by the client, first name for a code wins.
create or replace function public.onyx_room_join(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return false;
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return false;
  end if;
  insert into public.rooms (code, name) values (p_code, trim(p_room_name))
  on conflict (code) do nothing;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return true;
end $$;

-- Ranking by average member points; member count + total shown alongside.
create or replace function public.onyx_rooms_leaderboard()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.average desc, t.total desc),
                  '[]'::jsonb)
  from (
    select r.code as code, r.name as name,
           count(m.name)::int as member_count,
           coalesce(jsonb_agg(m.name order by m.name), '[]'::jsonb) as members,
           coalesce(sum(public.onyx_member_points(m.name)), 0)::int as total,
           round(coalesce(sum(public.onyx_member_points(m.name)), 0)::numeric
                 / greatest(count(m.name), 1), 1) as average
    from public.rooms r
    join public.room_members m on m.code = r.code
    group by r.code, r.name
    order by average desc, total desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_progress_points(jsonb) from public, anon, authenticated;
revoke execute on function public.onyx_member_points(text) from public, anon, authenticated;
revoke execute on function public.onyx_room_join(text, text, text, text, text) from public;
revoke execute on function public.onyx_rooms_leaderboard() from public;
grant execute on function public.onyx_room_join(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_rooms_leaderboard() to anon, authenticated;

revoke all on public.rooms, public.room_members from anon, authenticated;

-- ===================== v35: leaderboard counts historical points =====================
-- Edit 35: the old onyx_leaderboard only summed points_ledger rows, so points
-- earned before the ledger existed (or by admins, who never wrote ledger
-- rows) showed 0, and students without ledger rows were missing entirely.
-- Now every student + admin appears, and the unrecorded remainder
-- (computed total from progress - recorded ledger total) counts in the
-- current period. Test/internal names are hidden. Safe to run over v33;
-- includes everything above, so run this file instead of v33.

create or replace function public.onyx_subject_points(p_data jsonb, p_subject text)
returns int language sql immutable set search_path = public, extensions as $$
  select coalesce((select count(*)::int * 10 from jsonb_each(
            case when jsonb_typeof(p_data->'ans') = 'object' then p_data->'ans'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb and key like p_subject || 'q%'), 0)
       + coalesce((select count(*)::int * 20 from jsonb_each(
            case when jsonb_typeof(p_data->'done') = 'object' then p_data->'done'
                 else '{}'::jsonb end)
          where value = 'true'::jsonb
            and key ~ ('^' || p_subject || '[0-9]+$')), 0)
       + case when jsonb_typeof(p_data->'exams') = 'array'
              then (select count(*)::int * 50
                    from jsonb_array_elements(p_data->'exams') e
                    where e->>'subject' = p_subject)
              else 0 end
$$;

create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           (coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0))::int as pts,
           a.avatar as avatar
    from (
      select p.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(p.data)
                  else public.onyx_subject_points(p.data, p_subject) end as computed,
             p.data->'big'->>'avatar' as avatar
      from public.progress p
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where (at >= p_from or id like 'seed-%')
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, a.name
    limit 100
  ) t
$$;

revoke execute on function public.onyx_subject_points(jsonb, text) from public, anon, authenticated;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== Edit 37: leaderboard includes ALL registered =====================
-- Diagnosis 2026-12-25: 60 students registered but central leaderboard
-- returned [] -- v35 SQL had not been run (only v33), and the v33 function
-- summed points_ledger only, which was empty. Even v35 only iterated the
-- progress table, so a registered student whose progress row had not been
-- created yet was invisible. Now: every registered student (students table)
-- LEFT JOIN progress, plus admins; points computed from progress (correct
-- answers/done lectures/exams/bonus) with unrecorded remainder in current
-- period; solved = answered-question count so solvers are visible even
-- before any ledger row exists. Run THIS file once instead of v35/v33.

create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           (coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0))::int as pts,
           a.solved as solved,
           a.avatar as avatar
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where (at >= p_from or id like 'seed-%')
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;

revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== Edit 38: strictly unique username =====================
-- Username is the account identity for recovery/reset codes, rooms and
-- leaderboard, so duplicates must be impossible -- including look-alikes:
-- different case, extra spaces, Arabic hamza/taa-marbuta/alef-maqsura
-- variants, diacritics and tatweel all count as the SAME name.
-- Registration with a taken name is rejected ('duplicate' / 'exists'),
-- never creates a second account. Recovery and admin reset-code issuing
-- resolve the account by the same normalised name, so the code always
-- lands on the one unique account. Run THIS file once instead of v37.

create or replace function public.onyx_norm_name(p text) returns text
language sql immutable set search_path = public, extensions as $$
  select regexp_replace(
           translate(lower(trim(coalesce(p,''))),
                     'أإآةىؤئـًٌٍَُِّْٰ',
                     'اااهيوي'),
           '\s+', ' ', 'g')
$$;

-- Hard guarantee where possible: unique index on normalised name.
-- If legacy look-alike duplicates already exist this is skipped (login
-- below still rejects new duplicates) instead of failing the whole file.
do $$ begin
  create unique index if not exists students_norm_name_uidx
    on public.students (public.onyx_norm_name(name));
exception when others then
  raise notice 'norm unique index skipped (legacy duplicates?): %', sqlerrm;
end $$;

create or replace function public.onyx_login(p_name text, p_password text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.students%rowtype; tok text; prog jsonb; v_name text; v_created boolean := false;
begin
  v_name := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
  if length(v_name) = 0 or length(v_name) > 80
     or p_password is null or length(p_password) < 6 then
    return jsonb_build_object('status','invalid');
  end if;
  -- one unique account per normalised name
  select * into r from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(v_name)
   order by (name = v_name) desc limit 1;
  if not found then
    begin
      insert into public.students (name, pass_hash)
      values (v_name, public.onyx_sha(p_password));
    exception when unique_violation then
      return jsonb_build_object('status','duplicate');
    end;
    v_created := true;
    select * into r from public.students where name = v_name;
  elsif r.name <> v_name then
    -- look-alike of an existing account: never a second registration
    return jsonb_build_object('status','duplicate','name',r.name);
  end if;
  if r.pass_hash is null then return jsonb_build_object('status','cancelled'); end if;
  if r.pass_hash <> public.onyx_sha(p_password) then
    return jsonb_build_object('status','exists');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.students
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where name = r.name;
  delete from public.student_sessions where name = r.name and exp <= now();
  insert into public.student_sessions (name, token_hash, exp)
  values (r.name, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  select data into prog from public.progress where name = r.name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog,'name',r.name,'created',v_created);
end $$;

-- Recovery: resolve the unique account by normalised name; reset hash is
-- checked against the stored exact name.
create or replace function public.onyx_recover(p_name text, p_code text, p_new_password text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_name text;
begin
  if p_new_password is null or length(p_new_password) < 6 then return false; end if;
  select name into v_name from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(p_name) limit 1;
  if v_name is null then return false; end if;
  update public.students
     set pass_hash = public.onyx_sha(p_new_password),
         reset_hash = null, reset_exp = null, session_hash = null, session_exp = null
   where name = v_name
     and reset_hash = public.onyx_sha('onyx-reset:' || v_name || ':' || p_code)
     and reset_exp > now();
  get diagnostics n = row_count;
  if n > 0 then delete from public.student_sessions where name = v_name; end if;
  return n > 0;
end $$;

-- Admin issuing a reset code: same normalised resolution, code bound to
-- the stored exact unique name.
create or replace function public.onyx_admin_issue_reset(p_aid text, p_token text, p_name text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare code text; n int; v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select name into v_name from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(p_name) limit 1;
  if v_name is null then return null; end if;
  code := lpad(floor(random() * 1000000)::int::text, 6, '0');
  update public.students
     set pass_hash = null,
         reset_hash = public.onyx_sha('onyx-reset:' || v_name || ':' || code),
         reset_exp = now() + interval '48 hours',
         session_hash = null, session_exp = null
   where name = v_name;
  get diagnostics n = row_count;
  if n = 0 then return null; end if;
  delete from public.student_sessions where name = v_name;
  return code;
end $$;

revoke execute on function public.onyx_norm_name(text) from public, anon, authenticated;

-- ===================== Edit 41: auto-register local accounts on open =====================
-- Local-only accounts (created while the server did not answer, e.g.
-- كيرلس هاني) never appeared in the admin panel: on open the student is
-- already logged in locally with no central token, and registration only
-- happened on a fresh manual login. The device stores only the SHA-256
-- password hash (onyx_users) -- the same value stored here as pass_hash --
-- so this RPC registers/claims the account by that hash, with the same
-- normalised-unique-name rules as onyx_login, and issues a session token.
-- Knowing the hash is equivalent to knowing the stored credential; hashes
-- are never exposed by any RPC. Run THIS file once instead of v38.
create or replace function public.onyx_register_local(p_name text, p_pass_hash text) returns jsonb
language plpgsql security definer set search_path = public, extensions as $$
declare r public.students%rowtype; tok text; prog jsonb; v_name text;
begin
  v_name := regexp_replace(trim(coalesce(p_name,'')), '\s+', ' ', 'g');
  if length(v_name) = 0 or length(v_name) > 80
     or p_pass_hash is null or p_pass_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('status','invalid');
  end if;
  select * into r from public.students
   where public.onyx_norm_name(name) = public.onyx_norm_name(v_name)
   order by (name = v_name) desc limit 1;
  if not found then
    begin
      insert into public.students (name, pass_hash) values (v_name, p_pass_hash);
    exception when unique_violation then
      return jsonb_build_object('status','duplicate');
    end;
    select * into r from public.students where name = v_name;
  elsif r.name <> v_name then
    return jsonb_build_object('status','duplicate','name',r.name);
  end if;
  if r.pass_hash is null then return jsonb_build_object('status','cancelled'); end if;
  if r.pass_hash <> p_pass_hash then
    return jsonb_build_object('status','exists');
  end if;
  tok := gen_random_uuid()::text || gen_random_uuid()::text;
  update public.students
     set session_hash = public.onyx_sha(tok), session_exp = now() + interval '30 days'
   where name = r.name;
  delete from public.student_sessions where name = r.name and exp <= now();
  insert into public.student_sessions (name, token_hash, exp)
  values (r.name, public.onyx_sha(tok), now() + interval '30 days')
  on conflict do nothing;
  select data into prog from public.progress where name = r.name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog,'name',r.name);
end $$;
revoke execute on function public.onyx_register_local(text, text) from public;
grant execute on function public.onyx_register_local(text, text) to anon, authenticated;


-- ===================== v43: primary-admin student account (limited) =====================
-- Aggregates only. No password/hash, notes, answers or session data ever
-- leave this function, and only the primary admin's valid session gets
-- anything at all (Yassmen/Elhalwany -> null).
create or replace function public.onyx_admin_student_account(p_aid text, p_token text, p_name text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare v_data jsonb; v_created timestamptz; v_name text;
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select s.name, s.created_at, coalesce(p.data, '{}'::jsonb)
    into v_name, v_created, v_data
    from public.students s
    left join public.progress p on p.name = s.name
   where public.onyx_norm_name(s.name) = public.onyx_norm_name(p_name)
   order by (s.name = p_name) desc limit 1;
  if v_name is null then
    -- admins are not students rows; their progress lives in admin_progress
    select ap.data into v_data from public.admin_progress ap
     where ap.aid = case p_name when 'السماحي' then 'elsamahy'
                                 when 'ياسمين' then 'yassmen'
                                 when 'الحلواني' then 'elhalawany' end;
    if v_data is null then return null; end if;
    v_name := p_name;
  end if;
  return jsonb_build_object(
    'name', v_name,
    'created_at', v_created,
    'pts', public.onyx_progress_points(v_data),
    'solved', (select count(*)::int from jsonb_each(
                 case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'right', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'ansN', (select count(*)::int from jsonb_each(
               case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'doneN', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'done')='object' then v_data->'done' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'exams', case when jsonb_typeof(v_data->'exams')='array'
                  then jsonb_array_length(v_data->'exams') else 0 end,
    'days', coalesce((select jsonb_agg(x) from (
                select jsonb_array_elements_text(
                  case when jsonb_typeof(v_data->'big'->'days')='array'
                       then v_data->'big'->'days' else '[]'::jsonb end) as x
                order by x desc limit 90) t), '[]'::jsonb),
    'avatar', v_data->'big'->>'avatar');
end $$;
revoke execute on function public.onyx_admin_student_account(text, text, text) from public;
grant execute on function public.onyx_admin_student_account(text, text, text) to anon, authenticated;


-- ===================== v44: room chat + max 10 members =====================
create table if not exists public.room_messages (
  id bigint generated always as identity primary key,
  code text not null,
  name text not null,
  msg text not null,
  created_at timestamptz not null default now()
);
create index if not exists room_messages_code_id_idx
  on public.room_messages (code, id);
alter table public.room_messages enable row level security;
revoke all on public.room_messages from anon, authenticated;

-- Join with the 10-member cap. Returns 'ok' (member, incl. already-member),
-- 'full' (10 members already and caller is not one of them), 'invalid'.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  insert into public.rooms (code, name) values (p_code, trim(p_room_name))
  on conflict (code) do nothing;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then return 'full'; end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- Same cap on the original boolean join (existing clients / sync).
create or replace function public.onyx_room_join(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  return public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code) = 'ok';
end $$;

create or replace function public.onyx_room_chat_send(
  p_name text, p_aid text, p_token text, p_code text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_id bigint; v_join text;
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 500
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  -- sending joins you first if there is a seat (cap still enforced)
  v_join := public.onyx_room_join2(p_name, p_aid, p_token, p_code, p_code);
  if v_join <> 'ok' then
    return jsonb_build_object('status', case when v_join = 'full' then 'full' else 'not_member' end);
  end if;
  insert into public.room_messages (code, name, msg)
  values (p_code, trim(p_name), trim(p_msg)) returning id into v_id;
  return jsonb_build_object('status','ok','id',v_id);
end $$;

create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if not exists (select 1 from public.room_members
                  where code = p_code and name = trim(p_name)) then
    return null;  -- members only
  end if;
  return jsonb_build_object(
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at from (
          select id, name, msg, created_at from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_send(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_list(text, text, text, text, bigint) from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_send(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_list(text, text, text, text, bigint) to anon, authenticated;


-- ===================== v45: dedupe rooms (ONYX vs ROOM-895941) =====================
-- Merge duplicate rooms into the real one. A duplicate is a room whose
-- NAME equals another room's CODE, or whose normalised name matches an
-- earlier room. Members and chat move; the duplicate row is deleted.
do $$
declare dup record; target text;
begin
  for dup in
    select r.code, r.name from public.rooms r
     where exists (select 1 from public.rooms o
                    where o.code <> r.code
                      and (r.name = o.code
                           or lower(trim(r.name)) = lower(trim(o.name))
                              and o.created_at < r.created_at))
     order by r.created_at desc
  loop
    select o.code into target from public.rooms o
     where o.code <> dup.code
       and (dup.name = o.code
            or lower(trim(dup.name)) = lower(trim(o.name)))
     order by (dup.name = o.code) desc, o.created_at asc
     limit 1;
    if target is null then continue; end if;
    insert into public.room_members (code, name)
      select target, name from public.room_members where code = dup.code
      on conflict do nothing;
    update public.room_messages set code = target where code = dup.code;
    delete from public.rooms where code = dup.code;
  end loop;
end $$;

-- join2 with name healing: real name replaces a code-name, never reverse.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  insert into public.rooms (code, name) values (p_code, trim(p_room_name))
  on conflict (code) do update set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then return 'full'; end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- join3: same cap, returns the real room name so joining by code displays
-- ONYX, not ROOM-895941.
create or replace function public.onyx_room_join3(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_status text; v_name text;
begin
  v_status := public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code);
  select name into v_name from public.rooms where code = p_code;
  return jsonb_build_object(
    'status', v_status,
    'name', coalesce(v_name, p_room_name),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb));
end $$;
revoke execute on function public.onyx_room_join3(text, text, text, text, text) from public;
grant execute on function public.onyx_room_join3(text, text, text, text, text) to anon, authenticated;


-- ===================== v46: consistent student stats =====================
-- Leaderboard rows now carry the breakdown computed from the same
-- progress row as pts: right, done_n, exams_n, bonus, computed, days.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           (coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where (at >= p_from or id like 'seed-%')
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;

-- Admin student account: same aggregates + bonus (pts = right*10 +
-- doneN*20 + exams*50 + bonus, always, from one progress row).
create or replace function public.onyx_admin_student_account(p_aid text, p_token text, p_name text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare v_data jsonb; v_created timestamptz; v_name text;
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select s.name, s.created_at, coalesce(p.data, '{}'::jsonb)
    into v_name, v_created, v_data
    from public.students s
    left join public.progress p on p.name = s.name
   where public.onyx_norm_name(s.name) = public.onyx_norm_name(p_name)
   order by (s.name = p_name) desc limit 1;
  if v_name is null then
    select ap.data into v_data from public.admin_progress ap
     where ap.aid = case p_name when 'السماحي' then 'elsamahy'
                                 when 'ياسمين' then 'yassmen'
                                 when 'الحلواني' then 'elhalawany' end;
    if v_data is null then return null; end if;
    v_name := p_name;
  end if;
  return jsonb_build_object(
    'name', v_name, 'created_at', v_created,
    'pts', public.onyx_progress_points(v_data),
    'solved', (select count(*)::int from jsonb_each(
                 case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'right', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'ansN', (select count(*)::int from jsonb_each(
               case when jsonb_typeof(v_data->'ans')='object' then v_data->'ans' else '{}'::jsonb end)),
    'doneN', (select count(*)::int from jsonb_each(
                case when jsonb_typeof(v_data->'done')='object' then v_data->'done' else '{}'::jsonb end)
              where value = 'true'::jsonb),
    'exams', case when jsonb_typeof(v_data->'exams')='array'
                  then jsonb_array_length(v_data->'exams') else 0 end,
    'bonus', case when jsonb_typeof(v_data->'big'->'bonus')='number'
                  then (v_data->'big'->>'bonus')::int else 0 end,
    'days', coalesce((select jsonb_agg(x) from (
                select jsonb_array_elements_text(
                  case when jsonb_typeof(v_data->'big'->'days')='array'
                       then v_data->'big'->'days' else '[]'::jsonb end) as x
                order by x desc limit 90) t), '[]'::jsonb),
    'avatar', v_data->'big'->>'avatar');
end $$;
revoke execute on function public.onyx_admin_student_account(text, text, text) from public;
grant execute on function public.onyx_admin_student_account(text, text, text) to anon, authenticated;

-- ===================== v49: friend requests =====================
create table if not exists public.friend_requests (
  from_name text not null,
  to_name text not null,
  status text not null default 'pending'
    check (status in ('pending','accepted','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (from_name, to_name)
);
create index if not exists friend_requests_to_idx
  on public.friend_requests (to_name, status);
alter table public.friend_requests enable row level security;
revoke all on public.friend_requests from anon, authenticated;

-- Resolve a typed name to the unique account name (student or admin).
create or replace function public.onyx_resolve_name(p_name text)
returns text language sql stable security definer set search_path = public, extensions as $$
  select coalesce(
    (select s.name from public.students s
      where public.onyx_norm_name(s.name) = public.onyx_norm_name(p_name)
      order by (s.name = p_name) desc limit 1),
    case public.onyx_norm_name(p_name)
      when public.onyx_norm_name('السماحي') then 'السماحي'
      when public.onyx_norm_name('ياسمين') then 'ياسمين'
      when public.onyx_norm_name('الحلواني') then 'الحلواني' end)
$$;
revoke execute on function public.onyx_resolve_name(text) from public, anon, authenticated;

create or replace function public.onyx_friend_send(
  p_name text, p_aid text, p_token text, p_to text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_to text; v_status text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_to := public.onyx_resolve_name(trim(coalesce(p_to,'')));
  if v_to is null then return jsonb_build_object('status','notfound'); end if;
  if public.onyx_norm_name(v_to) = public.onyx_norm_name(p_name) then
    return jsonb_build_object('status','self');
  end if;
  -- already friends either direction?
  select status into v_status from public.friend_requests
   where (from_name = p_name and to_name = v_to)
      or (from_name = v_to and to_name = p_name)
   order by (status = 'accepted') desc limit 1;
  if v_status = 'accepted' then
    return jsonb_build_object('status','accepted','name',v_to);
  end if;
  if v_status = 'pending' then
    return jsonb_build_object('status','pending','name',v_to);
  end if;
  insert into public.friend_requests (from_name, to_name, status)
  values (p_name, v_to, 'pending')
  on conflict (from_name, to_name)
    do update set status = 'pending', updated_at = now();
  return jsonb_build_object('status','ok','name',v_to);
end $$;

create or replace function public.onyx_friend_respond(
  p_name text, p_aid text, p_token text, p_from text, p_accept boolean)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_from text; n int;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_from := public.onyx_resolve_name(trim(coalesce(p_from,'')));
  if v_from is null then return jsonb_build_object('status','notfound'); end if;
  update public.friend_requests
     set status = case when p_accept then 'accepted' else 'rejected' end,
         updated_at = now()
   where from_name = v_from and to_name = p_name and status = 'pending';
  get diagnostics n = row_count;
  if n = 0 then return jsonb_build_object('status','none'); end if;
  return jsonb_build_object('status',
    case when p_accept then 'accepted' else 'rejected' end, 'name', v_from);
end $$;

create or replace function public.onyx_friend_list(
  p_name text, p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  return jsonb_build_object(
    'incoming', coalesce((select jsonb_agg(jsonb_build_object(
        'name', fr.from_name,
        'avatar', (select p.data->'big'->>'avatar' from public.progress p
                    where p.name = fr.from_name))
        order by fr.created_at desc)
      from public.friend_requests fr
      where fr.to_name = p_name and fr.status = 'pending'), '[]'::jsonb),
    'outgoing', coalesce((select jsonb_agg(jsonb_build_object(
        'name', fr.to_name,
        'avatar', (select p.data->'big'->>'avatar' from public.progress p
                    where p.name = fr.to_name))
        order by fr.created_at desc)
      from public.friend_requests fr
      where fr.from_name = p_name and fr.status = 'pending'), '[]'::jsonb),
    'friends', coalesce((select jsonb_agg(jsonb_build_object(
        'name', f.name, 'avatar', f.avatar, 'pts', f.pts, 'solved', f.solved)
        order by f.pts desc)
      from (
        select case when fr.from_name = p_name then fr.to_name
                    else fr.from_name end as name,
               p.data->'big'->>'avatar' as avatar,
               public.onyx_progress_points(coalesce(p.data,'{}'::jsonb)) as pts,
               coalesce((select count(*)::int from jsonb_each(
                 case when jsonb_typeof(p.data->'ans')='object'
                      then p.data->'ans' else '{}'::jsonb end)),0) as solved
          from public.friend_requests fr
          left join public.progress p
            on p.name = case when fr.from_name = p_name then fr.to_name
                             else fr.from_name end
         where fr.status = 'accepted'
           and (fr.from_name = p_name or fr.to_name = p_name)
      ) f), '[]'::jsonb));
end $$;
revoke execute on function public.onyx_friend_send(text, text, text, text) from public;
revoke execute on function public.onyx_friend_respond(text, text, text, text, boolean) from public;
revoke execute on function public.onyx_friend_list(text, text, text) from public;
grant execute on function public.onyx_friend_send(text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_friend_respond(text, text, text, text, boolean) to anon, authenticated;
grant execute on function public.onyx_friend_list(text, text, text) to anon, authenticated;

-- ===================== v55: 3-room limit, creator/primary delete,
-- primary-admin-only oversight of all rooms (edit 55) =====================
-- Rules: every user (students AND the other admins Yassmen/El-Halawany --
-- no admin bypass for them) may create+join 3 rooms total. Existing
-- memberships over 3 are grandfathered; no new create/join until under 3.
-- Only the room creator or the PRIMARY ADMIN (elsamahy) can delete a room.
-- Only the primary admin can list all rooms and read any room's chat
-- without joining. Deleted rooms leave a tombstone so members' auto-sync
-- can never resurrect them.

alter table public.rooms add column if not exists creator_name text;
-- Backfill: earliest member is the creator of pre-v55 rooms.
update public.rooms r set creator_name = (
  select m.name from public.room_members m
   where m.code = r.code order by m.joined_at asc, m.name asc limit 1)
 where r.creator_name is null;

create table if not exists public.deleted_rooms (
  code text primary key,
  name text,
  creator_name text,
  deleted_by text,
  deleted_at timestamptz not null default now()
);
alter table public.deleted_rooms enable row level security;
revoke all on public.deleted_rooms from anon, authenticated;

-- Internal helper: primary admin = elsamahy with a valid admin token.
create or replace function public.onyx_is_primary(p_aid text, p_token text)
returns boolean language sql stable security definer
set search_path = public, extensions as $$
  select p_aid = 'elsamahy' and public.onyx_admin_ok(p_aid, p_token)
$$;
revoke execute on function public.onyx_is_primary(text, text)
  from public, anon, authenticated;

-- FIX (review 2026-12-25): an admin token must be bound to THAT admin's
-- own name -- previously any admin could pass p_name = the creator and
-- manage/delete someone else's room.
create or replace function public.onyx_admin_name_ok(p_aid text, p_name text)
returns boolean language sql immutable set search_path = public, extensions as $$
  select public.onyx_norm_name(p_name) in (select public.onyx_norm_name(x) from unnest(case p_aid
    when 'elsamahy' then array['elsamahy','el-samahy','el samahy','السماحي','eng el-samahy']
    when 'yassmen' then array['yassmen','yassmen atiya','yasmen','ياسمين','ياسمين عطية','eng yassmen atiya']
    when 'elhalawany' then array['elhalawany','el-halawany','el halawany','الحلواني','eng el-halawany']
    else array[]::text[] end) as x)
$$;
revoke execute on function public.onyx_admin_name_ok(text, text)
  from public, anon, authenticated;


-- Join/create with: deleted tombstone, 3-room user limit (primary exempt),
-- 10-member cap. Per-user + per-room advisory locks serialize joins so two
-- simultaneous joins cannot race past 3, and join-vs-delete cannot
-- resurrect a deleted room. Returns ok/full/room_limit/deleted/invalid.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_existed boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room_user:' || trim(p_name)));
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return 'deleted';
  end if;
  select exists (select 1 from public.rooms where code = p_code) into v_existed;
  insert into public.rooms (code, name, creator_name)
  values (p_code, trim(p_room_name), trim(p_name))
  on conflict (code) do update
    set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';  -- already a member: grandfathered even over the limit
  end if;
  if not public.onyx_is_primary(p_aid, p_token) then
    select count(*) into n from public.room_members where name = trim(p_name);
    if n >= 3 then
      if not v_existed then delete from public.rooms where code = p_code; end if;
      return 'room_limit';
    end if;
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then
    if not v_existed then delete from public.rooms where code = p_code; end if;
    return 'full';
  end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- join3: same rules, returns real name + creator + members.
create or replace function public.onyx_room_join3(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_status text; v_name text; v_creator text;
begin
  v_status := public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code);
  select name, creator_name into v_name, v_creator
    from public.rooms where code = p_code;
  if v_name is null then
    select name, creator_name into v_name, v_creator
      from public.deleted_rooms where code = p_code;
  end if;
  return jsonb_build_object(
    'status', v_status,
    'name', coalesce(v_name, p_room_name),
    'creator', v_creator,
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb));
end $$;

-- Chat list: members only -- except the PRIMARY ADMIN, who may read any
-- room's chat without joining. Other admins get no bypass.
create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  if not public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return null;  -- members only
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at from (
          select id, name, msg, created_at from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

-- Chat send: joins first if there is a seat (caps enforced) -- except the
-- primary admin viewing a room he is not a member of: view-only, no join.
create or replace function public.onyx_room_chat_send(
  p_name text, p_aid text, p_token text, p_code text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_id bigint; v_join text;
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 500
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status','deleted');
  end if;
  if public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return jsonb_build_object('status','view_only');
  end if;
  v_join := public.onyx_room_join2(p_name, p_aid, p_token, p_code, p_code);
  if v_join <> 'ok' then
    return jsonb_build_object('status',
      case when v_join in ('full','room_limit','deleted','removed','name_taken') then v_join
           else 'not_member' end);
  end if;
  insert into public.room_messages (code, name, msg)
  values (p_code, trim(p_name), trim(p_msg)) returning id into v_id;
  return jsonb_build_object('status','ok','id',v_id);
end $$;

-- Delete a room: creator or PRIMARY ADMIN only. Other admins are
-- forbidden unless they created the room. Tombstone first, then wipe
-- messages + members + room, all under the per-room lock.
create or replace function public.onyx_room_delete(
  p_name text, p_aid text, p_token text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_name text; v_creator text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','invalid');
  end if;
  if p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  select name, creator_name into v_name, v_creator
    from public.rooms where code = p_code for update;
  if v_name is null then
    if exists (select 1 from public.deleted_rooms where code = p_code) then
      return jsonb_build_object('status','deleted');
    end if;
    return jsonb_build_object('status','notfound');
  end if;
  if not public.onyx_is_primary(p_aid, p_token)
     and (v_creator is null or v_creator <> trim(p_name)
          or not (public.onyx_student_ok(p_name, p_token)
                  or (public.onyx_admin_ok(p_aid, p_token)
                      and public.onyx_admin_name_ok(p_aid, p_name)))) then
    return jsonb_build_object('status','forbidden');
  end if;
  insert into public.deleted_rooms (code, name, creator_name, deleted_by)
  values (p_code, v_name, v_creator, trim(p_name))
  on conflict (code) do nothing;
  delete from public.room_messages where code = p_code;
  delete from public.room_members where code = p_code;
  delete from public.rooms where code = p_code;
  return jsonb_build_object('status','ok');
end $$;

-- PRIMARY ADMIN ONLY: every room with creator, members, last activity.
create or replace function public.onyx_primary_rooms_list(
  p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_is_primary(p_aid, p_token) then
    return null;
  end if;
  return coalesce((select jsonb_agg(row_to_json(t)::jsonb
                                     order by t.last_activity desc nulls last)
    from (
      select r.code as code, r.name as name, r.creator_name as creator,
             (select count(*)::int from public.room_members m
               where m.code = r.code) as member_count,
             coalesce((select jsonb_agg(m.name order by m.name)
                         from public.room_members m where m.code = r.code),
                      '[]'::jsonb) as members,
             greatest(r.created_at,
                      coalesce((select max(msg.created_at)
                                  from public.room_messages msg
                                 where msg.code = r.code), r.created_at))
               as last_activity,
             r.created_at as created_at
        from public.rooms r
       order by last_activity desc
       limit 200) t), '[]'::jsonb);
end $$;

-- Rooms leaderboard now carries the creator too.
create or replace function public.onyx_rooms_leaderboard()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.average desc, t.total desc),
                  '[]'::jsonb)
  from (
    select r.code as code, r.name as name, r.creator_name as creator,
           count(m.name)::int as member_count,
           coalesce(jsonb_agg(m.name order by m.name), '[]'::jsonb) as members,
           coalesce(sum(public.onyx_member_points(m.name)), 0)::int as total,
           round(coalesce(sum(public.onyx_member_points(m.name)), 0)::numeric
                 / greatest(count(m.name), 1), 1) as average
    from public.rooms r
    join public.room_members m on m.code = r.code
    group by r.code, r.name, r.creator_name
    order by average desc, total desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_join3(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_send(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_list(text, text, text, text, bigint) from public;
revoke execute on function public.onyx_room_delete(text, text, text, text) from public;
revoke execute on function public.onyx_primary_rooms_list(text, text) from public;
revoke execute on function public.onyx_rooms_leaderboard() from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_join3(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_send(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_list(text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_room_delete(text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_primary_rooms_list(text, text) to anon, authenticated;
grant execute on function public.onyx_rooms_leaderboard() to anon, authenticated;
revoke all on public.rooms, public.room_members, public.room_messages,
  public.deleted_rooms from anon, authenticated;

-- ===================== v57: private chat between friends (edit 57) =====================
-- 1-to-1 messages only between ACCEPTED friends. Server checks auth
-- (student session or admin session) AND accepted friendship in either
-- direction on every read/send; nobody else (including other admins)
-- can read a pair's chat through these functions. Primary admin gets no
-- special access here -- oversight stays rooms-only (edit 55).
create table if not exists public.friend_messages (
  id bigint generated always as identity primary key,
  from_name text not null,
  to_name text not null,
  msg text not null check (char_length(msg) between 1 and 500),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index if not exists friend_messages_pair_idx
  on public.friend_messages (from_name, to_name, id);
create index if not exists friend_messages_unread_idx
  on public.friend_messages (to_name, read_at);
alter table public.friend_messages enable row level security;
revoke all on public.friend_messages from anon, authenticated;

create or replace function public.onyx_are_friends(p_a text, p_b text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (
    select 1 from public.friend_requests fr
     where fr.status = 'accepted'
       and ((fr.from_name = p_a and fr.to_name = p_b)
         or (fr.from_name = p_b and fr.to_name = p_a)))
$$;
revoke execute on function public.onyx_are_friends(text, text) from public, anon, authenticated;

create or replace function public.onyx_friend_chat_send(
  p_name text, p_aid text, p_token text, p_friend text, p_msg text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text; v_msg text := trim(coalesce(p_msg,''));
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  if v_msg = '' then return jsonb_build_object('status','empty'); end if;
  insert into public.friend_messages (from_name, to_name, msg)
  values (p_name, v_friend, left(v_msg, 500));
  return jsonb_build_object('status','ok','name',v_friend);
end $$;

create or replace function public.onyx_friend_chat_list(
  p_name text, p_aid text, p_token text, p_friend text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  update public.friend_messages set read_at = now()
   where from_name = v_friend and to_name = p_name and read_at is null;
  return jsonb_build_object('status','ok','name',v_friend,
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'name', m.from_name, 'msg', m.msg,
        'at', extract(epoch from m.created_at) * 1000)
        order by m.id)
      from (select * from public.friend_messages
             where ((from_name = p_name and to_name = v_friend)
                 or (from_name = v_friend and to_name = p_name))
               and id > coalesce(p_after,0)
             order by id desc limit 200) m), '[]'::jsonb));
end $$;

create or replace function public.onyx_friend_unread(
  p_name text, p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  return coalesce((select jsonb_object_agg(from_name, n)
    from (select from_name, count(*)::int as n
            from public.friend_messages
           where to_name = p_name and read_at is null
           group by from_name) u), '{}'::jsonb);
end $$;

revoke execute on function public.onyx_friend_chat_send(text, text, text, text, text) from public;
revoke execute on function public.onyx_friend_chat_list(text, text, text, text, bigint) from public;
revoke execute on function public.onyx_friend_unread(text, text, text) from public;
grant execute on function public.onyx_friend_chat_send(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_friend_chat_list(text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_friend_unread(text, text, text) to anon, authenticated;
revoke all on public.friend_messages from anon, authenticated;

-- ===================== v61: reply/quote in chats (edit 61) =====================
alter table public.room_messages
  add column if not exists reply_to_id bigint,
  add column if not exists reply_name text,
  add column if not exists reply_msg text;
alter table public.friend_messages
  add column if not exists reply_to_id bigint,
  add column if not exists reply_name text,
  add column if not exists reply_msg text;

-- Room chat list now carries the quote snapshot.
create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  if not public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return null;  -- members only
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at,
               reply_to_id as reply_id, reply_name, reply_msg from (
          select id, name, msg, created_at, reply_to_id, reply_name, reply_msg
            from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

-- Room chat send with optional quote (p_reply_id). The snapshot is taken
-- from the quoted row in THIS room only; an id from elsewhere is ignored.
drop function if exists public.onyx_room_chat_send(text, text, text, text, text);
create or replace function public.onyx_room_chat_send(
  p_name text, p_aid text, p_token text, p_code text, p_msg text,
  p_reply_id bigint default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_id bigint; v_join text; v_qname text; v_qmsg text;
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 500
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return jsonb_build_object('status','invalid');
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status','deleted');
  end if;
  if public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return jsonb_build_object('status','view_only');
  end if;
  v_join := public.onyx_room_join2(p_name, p_aid, p_token, p_code, p_code);
  if v_join <> 'ok' then
    return jsonb_build_object('status',
      case when v_join in ('full','room_limit','deleted','removed','name_taken') then v_join
           else 'not_member' end);
  end if;
  if p_reply_id is not null then
    select name, left(msg, 200) into v_qname, v_qmsg
      from public.room_messages where id = p_reply_id and code = p_code;
  end if;
  insert into public.room_messages (code, name, msg, reply_to_id, reply_name, reply_msg)
  values (p_code, trim(p_name), trim(p_msg),
          case when v_qname is null then null else p_reply_id end, v_qname, v_qmsg)
  returning id into v_id;
  return jsonb_build_object('status','ok','id',v_id);
end $$;

-- Friend chat send with optional quote (same-conversation only).
drop function if exists public.onyx_friend_chat_send(text, text, text, text, text);
create or replace function public.onyx_friend_chat_send(
  p_name text, p_aid text, p_token text, p_friend text, p_msg text,
  p_reply_id bigint default null)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text; v_msg text := trim(coalesce(p_msg,''));
        v_id bigint; v_qname text; v_qmsg text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  if v_msg = '' then return jsonb_build_object('status','empty'); end if;
  if p_reply_id is not null then
    select from_name, left(msg, 200) into v_qname, v_qmsg
      from public.friend_messages
     where id = p_reply_id
       and ((from_name = p_name and to_name = v_friend)
         or (from_name = v_friend and to_name = p_name));
  end if;
  insert into public.friend_messages
    (from_name, to_name, msg, reply_to_id, reply_name, reply_msg)
  values (p_name, v_friend, left(v_msg, 500),
          case when v_qname is null then null else p_reply_id end, v_qname, v_qmsg)
  returning id into v_id;
  return jsonb_build_object('status','ok','name',v_friend,'id',v_id);
end $$;

-- Friend chat list now carries the quote snapshot.
create or replace function public.onyx_friend_chat_list(
  p_name text, p_aid text, p_token text, p_friend text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  update public.friend_messages set read_at = now()
   where from_name = v_friend and to_name = p_name and read_at is null;
  return jsonb_build_object('status','ok','name',v_friend,
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'name', m.from_name, 'msg', m.msg,
        'at', extract(epoch from m.created_at) * 1000,
        'reply_id', m.reply_to_id, 'reply_name', m.reply_name,
        'reply_msg', m.reply_msg)
        order by m.id)
      from (select * from public.friend_messages
             where ((from_name = p_name and to_name = v_friend)
                 or (from_name = v_friend and to_name = p_name))
               and id > coalesce(p_after,0)
             order by id desc limit 200) m), '[]'::jsonb));
end $$;

revoke execute on function public.onyx_room_chat_send(text, text, text, text, text, bigint) from public;
revoke execute on function public.onyx_friend_chat_send(text, text, text, text, text, bigint) from public;
grant execute on function public.onyx_room_chat_send(text, text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_friend_chat_send(text, text, text, text, text, bigint) to anon, authenticated;
revoke all on public.room_messages, public.friend_messages from anon, authenticated;

-- ===================== v64: seen indicator (edit 64) =====================
-- Friend chat list now also returns seen_id: the highest of MY messages
-- the friend has read (read_at is stamped when they open the chat).
create or replace function public.onyx_friend_chat_list(
  p_name text, p_aid text, p_token text, p_friend text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_friend text;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return jsonb_build_object('status','auth');
  end if;
  v_friend := public.onyx_resolve_name(trim(coalesce(p_friend,'')));
  if v_friend is null then return jsonb_build_object('status','notfound'); end if;
  if not public.onyx_are_friends(p_name, v_friend) then
    return jsonb_build_object('status','not_friends');
  end if;
  update public.friend_messages set read_at = now()
   where from_name = v_friend and to_name = p_name and read_at is null;
  return jsonb_build_object('status','ok','name',v_friend,
    'seen_id', coalesce((select max(id) from public.friend_messages
                          where from_name = p_name and to_name = v_friend
                            and read_at is not null), 0),
    'messages', coalesce((select jsonb_agg(jsonb_build_object(
        'id', m.id, 'name', m.from_name, 'msg', m.msg,
        'at', extract(epoch from m.created_at) * 1000,
        'reply_id', m.reply_to_id, 'reply_name', m.reply_name,
        'reply_msg', m.reply_msg)
        order by m.id)
      from (select * from public.friend_messages
             where ((from_name = p_name and to_name = v_friend)
                 or (from_name = v_friend and to_name = p_name))
               and id > coalesce(p_after,0)
             order by id desc limit 200) m), '[]'::jsonb));
end $$;

-- Room seen: last-read message id per member, stamped on chat open.
create table if not exists public.room_reads (
  code text not null,
  name text not null,
  last_read_id bigint not null default 0,
  updated_at timestamptz not null default now(),
  primary key (code, name)
);
revoke all on public.room_reads from anon, authenticated;

create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_member boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  v_member := exists (select 1 from public.room_members
                       where code = p_code and name = trim(p_name));
  if not public.onyx_is_primary(p_aid, p_token) and not v_member then
    return null;  -- members only
  end if;
  if v_member then
    insert into public.room_reads (code, name, last_read_id, updated_at)
    values (p_code, trim(p_name),
            coalesce((select max(id) from public.room_messages where code = p_code), 0),
            now())
    on conflict (code, name) do update
      set last_read_id = greatest(public.room_reads.last_read_id, excluded.last_read_id),
          updated_at = now();
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'reads', coalesce((select jsonb_agg(jsonb_build_object(
                           'name', name, 'last_read_id', last_read_id))
                         from public.room_reads where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at,
               reply_to_id as reply_id, reply_name, reply_msg from (
          select id, name, msg, created_at, reply_to_id, reply_name, reply_msg
            from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

-- ============================================================
-- Edit 74: unique room names. A second room named "ONYX" (or any
-- normalised look-alike: case/spaces/hamza variants) is rejected with
-- status 'name_taken'; "ONYX 2" is a different name and is allowed.
-- Placeholder rooms still named by their code do not block names.
-- ============================================================
do $$ begin
  create unique index if not exists rooms_norm_name_uidx
    on public.rooms (public.onyx_norm_name(name))
    where name <> code;
exception when others then
  raise notice 'rooms norm unique index skipped (legacy duplicates?): %', sqlerrm;
end $$;

create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_existed boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room_user:' || trim(p_name)));
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  if trim(p_room_name) <> p_code then
    perform pg_advisory_xact_lock(
      hashtext('onyx_room_name:' || public.onyx_norm_name(p_room_name)));
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return 'deleted';
  end if;
  select exists (select 1 from public.rooms where code = p_code) into v_existed;
  -- Unique room name: only when this call would create the room or give a
  -- placeholder room its real name. Joining by code (name = code) and
  -- re-joining an existing named room never trip this.
  if trim(p_room_name) <> p_code
     and (not v_existed or exists (select 1 from public.rooms
                                    where code = p_code and name = code))
     and exists (select 1 from public.rooms
                  where code <> p_code and name <> code
                    and public.onyx_norm_name(name)
                        = public.onyx_norm_name(p_room_name)) then
    return 'name_taken';
  end if;
  insert into public.rooms (code, name, creator_name)
  values (p_code, trim(p_room_name), trim(p_name))
  on conflict (code) do update
    set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  if not public.onyx_is_primary(p_aid, p_token) then
    select count(*) into n from public.room_members where name = trim(p_name);
    if n >= 3 then
      if not v_existed then delete from public.rooms where code = p_code; end if;
      return 'room_limit';
    end if;
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then
    if not v_existed then delete from public.rooms where code = p_code; end if;
    return 'full';
  end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;
revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;


-- ============================================================
-- Edit 75: room settings -- CREATOR or PRIMARY ADMIN only.
-- Change the room avatar (preset SVG data URI or uploaded photo,
-- stored on rooms.avatar and returned by leaderboard / primary
-- list / join3 / chat list) and remove a member. Removed members
-- land in room_removed and join2 refuses them with 'removed', so
-- auto-sync or re-typing the code cannot resurrect them. Other
-- admins manage only rooms they created. The creator can only be
-- removed by the primary admin, and nobody removes themselves.
-- ============================================================
alter table public.rooms add column if not exists avatar text;
create table if not exists public.room_removed (
  code text not null,
  name text not null,
  removed_by text,
  removed_at timestamptz not null default now(),
  primary key (code, name)
);
alter table public.room_removed enable row level security;
revoke all on public.room_removed from anon, authenticated;

create or replace function public.onyx_room_can_manage(
  p_name text, p_aid text, p_token text, p_code text)
returns boolean language sql stable security definer
set search_path = public, extensions as $$
  select public.onyx_is_primary(p_aid, p_token)
      or exists (select 1 from public.rooms r
                  where r.code = p_code
                    and r.creator_name is not null
                    and r.creator_name = trim(p_name)
                    and (public.onyx_student_ok(p_name, p_token)
                         or (public.onyx_admin_ok(p_aid, p_token)
                             and public.onyx_admin_name_ok(p_aid, p_name)))
                    and not exists (select 1 from public.room_removed x
                                     where x.code = p_code
                                       and x.name = trim(p_name)))
$$;
revoke execute on function public.onyx_room_can_manage(text, text, text, text)
  from public, anon, authenticated;

create or replace function public.onyx_room_set_avatar(
  p_name text, p_aid text, p_token text, p_code text, p_avatar text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
begin
  if p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$'
     or (p_avatar is not null
         and (p_avatar !~ '^data:image/(png|jpeg|jpg|webp|svg\+xml);'
              or length(p_avatar) > 200000)) then
    return jsonb_build_object('status','invalid');
  end if;
  if not exists (select 1 from public.rooms where code = p_code) then
    return jsonb_build_object('status','notfound');
  end if;
  if not public.onyx_room_can_manage(p_name, p_aid, p_token, p_code) then
    return jsonb_build_object('status','forbidden');
  end if;
  update public.rooms set avatar = p_avatar where code = p_code;
  return jsonb_build_object('status','ok');
end $$;

create or replace function public.onyx_room_remove_member(
  p_name text, p_aid text, p_token text, p_code text, p_member text)
returns jsonb language plpgsql security definer
set search_path = public, extensions as $$
declare v_creator text;
begin
  if p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$'
     or p_member is null or length(trim(p_member)) = 0
     or length(p_member) > 80 then
    return jsonb_build_object('status','invalid');
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  select creator_name into v_creator
    from public.rooms where code = p_code for update;
  if not found then
    return jsonb_build_object('status','notfound');
  end if;
  if not public.onyx_room_can_manage(p_name, p_aid, p_token, p_code) then
    return jsonb_build_object('status','forbidden');
  end if;
  if trim(p_member) = trim(p_name) then
    return jsonb_build_object('status','forbidden');
  end if;
  if v_creator is not null and trim(p_member) = v_creator
     and not public.onyx_is_primary(p_aid, p_token) then
    return jsonb_build_object('status','creator');
  end if;
  if not exists (select 1 from public.room_members
                  where code = p_code and name = trim(p_member)) then
    return jsonb_build_object('status','notfound');
  end if;
  delete from public.room_members
   where code = p_code and name = trim(p_member);
  delete from public.room_reads
   where code = p_code and name = trim(p_member);
  insert into public.room_removed (code, name, removed_by)
  values (p_code, trim(p_member), trim(p_name))
  on conflict (code, name) do update
    set removed_by = excluded.removed_by, removed_at = now();
  return jsonb_build_object('status','ok',
    'member_count', (select count(*)::int from public.room_members
                      where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code),
                        '[]'::jsonb));
end $$;

-- join2: a removed member is refused ('removed') before any seat
-- logic; everyone else keeps the edit-74 behaviour verbatim.
create or replace function public.onyx_room_join2(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare n int; v_existed boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return 'invalid';
  end if;
  if p_name is null or length(trim(p_name)) = 0 or length(p_name) > 80
     or p_room_name is null or length(trim(p_room_name)) = 0 or length(p_room_name) > 80
     or p_code is null or p_code !~ '^ROOM-[0-9]{1,10}$' then
    return 'invalid';
  end if;
  perform pg_advisory_xact_lock(hashtext('onyx_room_user:' || trim(p_name)));
  perform pg_advisory_xact_lock(hashtext('onyx_room:' || p_code));
  if trim(p_room_name) <> p_code then
    perform pg_advisory_xact_lock(
      hashtext('onyx_room_name:' || public.onyx_norm_name(p_room_name)));
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return 'deleted';
  end if;
  if exists (select 1 from public.room_removed
              where code = p_code and name = trim(p_name))
     and not public.onyx_is_primary(p_aid, p_token)
     and not exists (select 1 from public.room_members
                      where code = p_code and name = trim(p_name)) then
    return 'removed';
  end if;
  select exists (select 1 from public.rooms where code = p_code) into v_existed;
  if trim(p_room_name) <> p_code
     and (not v_existed or exists (select 1 from public.rooms
                                    where code = p_code and name = code))
     and exists (select 1 from public.rooms
                  where code <> p_code and name <> code
                    and public.onyx_norm_name(name)
                        = public.onyx_norm_name(p_room_name)) then
    return 'name_taken';
  end if;
  insert into public.rooms (code, name, creator_name)
  values (p_code, trim(p_room_name), trim(p_name))
  on conflict (code) do update
    set name = excluded.name
    where public.rooms.name = public.rooms.code
      and excluded.name <> public.rooms.code;
  perform 1 from public.rooms where code = p_code for update;
  if exists (select 1 from public.room_members
              where code = p_code and name = trim(p_name)) then
    return 'ok';
  end if;
  if not public.onyx_is_primary(p_aid, p_token) then
    select count(*) into n from public.room_members where name = trim(p_name);
    if n >= 3 then
      if not v_existed then delete from public.rooms where code = p_code; end if;
      return 'room_limit';
    end if;
  end if;
  select count(*) into n from public.room_members where code = p_code;
  if n >= 10 then
    if not v_existed then delete from public.rooms where code = p_code; end if;
    return 'full';
  end if;
  insert into public.room_members (code, name) values (p_code, trim(p_name))
  on conflict do nothing;
  return 'ok';
end $$;

-- join3 / chat list / leaderboard / primary list now carry avatar;
-- chat list also reports 'removed' to a removed member.
create or replace function public.onyx_room_join3(
  p_name text, p_aid text, p_token text, p_room_name text, p_code text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_status text; v_name text; v_creator text; v_avatar text;
begin
  v_status := public.onyx_room_join2(p_name, p_aid, p_token, p_room_name, p_code);
  select name, creator_name, avatar into v_name, v_creator, v_avatar
    from public.rooms where code = p_code;
  if v_name is null then
    select name, creator_name into v_name, v_creator
      from public.deleted_rooms where code = p_code;
  end if;
  return jsonb_build_object(
    'status', v_status,
    'name', coalesce(v_name, p_room_name),
    'creator', v_creator,
    'avatar', v_avatar,
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb));
end $$;

create or replace function public.onyx_room_chat_list(
  p_name text, p_aid text, p_token text, p_code text, p_after bigint default 0)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare v_member boolean;
begin
  if not (public.onyx_student_ok(p_name, p_token)
          or public.onyx_admin_ok(p_aid, p_token)) then
    return null;
  end if;
  if exists (select 1 from public.deleted_rooms where code = p_code) then
    return jsonb_build_object('status', 'deleted');
  end if;
  v_member := exists (select 1 from public.room_members
                       where code = p_code and name = trim(p_name));
  if not v_member and not public.onyx_is_primary(p_aid, p_token)
     and exists (select 1 from public.room_removed
                  where code = p_code and name = trim(p_name)) then
    return jsonb_build_object('status', 'removed');
  end if;
  if not public.onyx_is_primary(p_aid, p_token) and not v_member then
    return null;  -- members only
  end if;
  if v_member then
    insert into public.room_reads (code, name, last_read_id, updated_at)
    values (p_code, trim(p_name),
            coalesce((select max(id) from public.room_messages where code = p_code), 0),
            now())
    on conflict (code, name) do update
      set last_read_id = greatest(public.room_reads.last_read_id, excluded.last_read_id),
          updated_at = now();
  end if;
  return jsonb_build_object(
    'status', 'ok',
    'name', (select name from public.rooms where code = p_code),
    'creator', (select creator_name from public.rooms where code = p_code),
    'avatar', (select avatar from public.rooms where code = p_code),
    'member_count', (select count(*)::int from public.room_members where code = p_code),
    'members', coalesce((select jsonb_agg(name order by name)
                           from public.room_members where code = p_code), '[]'::jsonb),
    'reads', coalesce((select jsonb_agg(jsonb_build_object(
                           'name', name, 'last_read_id', last_read_id))
                         from public.room_reads where code = p_code), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(row_to_json(t)::jsonb order by t.id) from (
        select id, name, msg, created_at as at,
               reply_to_id as reply_id, reply_name, reply_msg from (
          select id, name, msg, created_at, reply_to_id, reply_name, reply_msg
            from public.room_messages
           where code = p_code and (coalesce(p_after,0) = 0 or id > p_after)
           order by id desc limit 100) last100
        order by id) t), '[]'::jsonb));
end $$;

create or replace function public.onyx_primary_rooms_list(
  p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_is_primary(p_aid, p_token) then
    return null;
  end if;
  return coalesce((select jsonb_agg(row_to_json(t)::jsonb
                                     order by t.last_activity desc nulls last)
    from (
      select r.code as code, r.name as name, r.creator_name as creator,
             r.avatar as avatar,
             (select count(*)::int from public.room_members m
               where m.code = r.code) as member_count,
             coalesce((select jsonb_agg(m.name order by m.name)
                         from public.room_members m where m.code = r.code),
                      '[]'::jsonb) as members,
             greatest(r.created_at,
                      coalesce((select max(msg.created_at)
                                  from public.room_messages msg
                                 where msg.code = r.code), r.created_at))
               as last_activity,
             r.created_at as created_at
        from public.rooms r
       order by last_activity desc
       limit 200) t), '[]'::jsonb);
end $$;

create or replace function public.onyx_rooms_leaderboard()
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.average desc, t.total desc),
                  '[]'::jsonb)
  from (
    select r.code as code, r.name as name, r.creator_name as creator,
           r.avatar as avatar,
           count(m.name)::int as member_count,
           coalesce(jsonb_agg(m.name order by m.name), '[]'::jsonb) as members,
           coalesce(sum(public.onyx_member_points(m.name)), 0)::int as total,
           round(coalesce(sum(public.onyx_member_points(m.name)), 0)::numeric
                 / greatest(count(m.name), 1), 1) as average
    from public.rooms r
    join public.room_members m on m.code = r.code
    group by r.code, r.name, r.creator_name, r.avatar
    order by average desc, total desc
    limit 50
  ) t
$$;

revoke execute on function public.onyx_room_join2(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_join3(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_chat_list(text, text, text, text, bigint) from public;
revoke execute on function public.onyx_room_set_avatar(text, text, text, text, text) from public;
revoke execute on function public.onyx_room_remove_member(text, text, text, text, text) from public;
revoke execute on function public.onyx_primary_rooms_list(text, text) from public;
revoke execute on function public.onyx_rooms_leaderboard() from public;
grant execute on function public.onyx_room_join2(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_join3(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_chat_list(text, text, text, text, bigint) to anon, authenticated;
grant execute on function public.onyx_room_set_avatar(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_room_remove_member(text, text, text, text, text) to anon, authenticated;
grant execute on function public.onyx_primary_rooms_list(text, text) to anon, authenticated;
grant execute on function public.onyx_rooms_leaderboard() to anon, authenticated;
revoke all on public.rooms, public.room_members, public.room_messages,
  public.deleted_rooms, public.room_removed from anon, authenticated;


-- ===================== v82: points audit =====================
-- Remove duplicated historical seed rows from the central ledger. The
-- leaderboard remainder (computed - recorded) rebuilds unrecorded points
-- exactly once, and clients re-seed under a fixed seed82-<subject> id.
delete from public.points_ledger where id like 'seed%' or id like '%:seed%' or id like 'adj82-%' or id like '%:adj82-%';

-- Negative deltas allowed (un-marking a lecture / resetting a section
-- must subtract from period points, not farm them).
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         to_timestamp(((e->>'t')::bigint) / 1000.0)
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do nothing;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

-- Admins sync their ledger too (before v82 they never did, so their
-- daily leaderboard always equalled their all-time total).
create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         to_timestamp(((e->>'t')::bigint) / 1000.0)
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do nothing;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- Leaderboard with the edit-82 invariant: period pts <= computed total.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           least(a.computed, greatest(0, coalesce(l.period_pts, 0)
            + greatest(a.computed - coalesce(l.all_pts, 0), 0)))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where p_subject = 'all' or subject = p_subject) as all_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== v94: seed points are not period earnings =====================
-- Edit 94: after Cairo midnight the daily board showed five students at
-- 50/20/20/20/10 -- exactly their all-time totals -- although they had
-- done nothing that day. Two leaks: (1) baseline seed82/adj82 ledger
-- rows were dated when a device first opened the site (after midnight
-- = "today"), and (2) onyx_leaderboard added the unrecorded remainder
-- (computed - recorded) to the CURRENT period, so any student with a
-- missing/incomplete central ledger showed their whole total every day.
-- Fix: baseline rows are re-dated to epoch and excluded from period
-- sums, the remainder is no longer added to any period, and points
-- sync forces baseline events to epoch even from older clients.
-- Period points now count ONLY real dated delta/bonus entries inside
-- the period, capped at the computed total (edit 82 invariant kept).
update public.points_ledger set at = 'epoch'::timestamptz
 where id like '%:seed82-%' or id like '%:adj82-%'
    or id like '%:seed%' or id like 'seed%';

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%';
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%';
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- Leaderboard: period pts = real dated entries in the period only.
-- No unrecorded-remainder top-up, no baseline seed/adj rows.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           least(a.computed, greatest(0, coalesce(l.period_pts, 0)))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as period_pts
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== v97: presence for Elhalwany too =====================
-- Edit 97: Abouda asked that Elhalwany can see who is online/offline,
-- and ONLY that. Every other primary-only function (rooms oversight,
-- certificates, student account view, leaderboard export) is unchanged
-- and still rejects elhalawany/yassmen. Yassmen does NOT get presence.
create or replace function public.onyx_presence_list(p_aid text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if p_aid not in ('elsamahy','elhalawany') or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('name', name, 'last_seen', last_seen))
                   from public.presence), '[]'::jsonb);
end $$;
revoke execute on function public.onyx_presence_list(text,text) from public;
grant execute on function public.onyx_presence_list(text,text) to anon, authenticated;


-- ===================== edit 105 (students / visitors in admin) =====================
-- Same as the hardening onyx_admin_data, plus account_type per student so
-- the admin panel can split 🎓 الطلاب / 👀 الزوار centrally on any device.
create or replace function public.onyx_admin_data(p_aid text, p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object(
                                            'name', s.name,
                                            'created_at', s.created_at,
                                            'account_type', coalesce(p.data->'big'->>'accountType','student'))
                                            order by s.created_at desc)
                          from public.students s
                          left join public.progress p on p.name = s.name), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object('id',id,'user_name',user_name,'msg',msg,
                                            'created_at',created_at,'pinned',pinned)
                                            order by pinned desc, created_at desc) from public.messages), '[]'::jsonb));
end $$;
revoke execute on function public.onyx_admin_data(text,text) from public;
grant execute on function public.onyx_admin_data(text,text) to anon, authenticated;

-- ===================== v114: merge jumps are not today's points =====================
-- A delta entry over 120 pts in one tick cannot be genuine earning
-- (answer 10, lecture 20, exam 50, tick every 4s); it is progress
-- pulled/merged from the server/another device landing on this device.
-- Re-date those rows to epoch: totals unchanged, period boards fixed.
update public.points_ledger set at = 'epoch'::timestamptz
 where pts > 120 and id like '%:d-%';

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
                   or ((e->>'id') like 'd-%' and (e->>'pts')::int > 120)
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%'
       or (public.points_ledger.id like '%:d-%' and public.points_ledger.pts > 120);
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'seed82-%' or (e->>'id') like 'adj82-%'
                   or (e->>'id') like 'seed%'
                   or ((e->>'id') like 'd-%' and (e->>'pts')::int > 120)
              then 'epoch'::timestamptz
              else to_timestamp(((e->>'t')::bigint) / 1000.0) end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where public.points_ledger.id like '%:seed82-%'
       or public.points_ledger.id like '%:adj82-%'
       or public.points_ledger.id like '%:seed%'
       or (public.points_ledger.id like '%:d-%' and public.points_ledger.pts > 120);
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- ===================== v115: period boards restart clean, all accounts =====================
-- Re-date every pre-115 dated delta/bonus row to epoch. Totals are
-- computed from progress, not from these rows, so nobody loses points;
-- only the contaminated daily/weekly/monthly sums are cleared.
update public.points_ledger set at = 'epoch'::timestamptz
 where id like '%:d-%' or id like '%:bonus-%'
    or (id like '%:d115-%' and pts > 60);

create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- ===================== v116: restore genuine period points =====================
-- 1) Progress merge: ledger copies with original timestamps win over
--    copies edit 115 zeroed (see header).
create or replace function public.onyx_merge_progress(p_old jsonb, p_new jsonb)
returns jsonb language plpgsql immutable set search_path = public, extensions as $$
declare
  o jsonb := case when jsonb_typeof(p_old) = 'object' then p_old else '{}'::jsonb end;
  n jsonb := case when jsonb_typeof(p_new) = 'object' then p_new else '{}'::jsonb end;
  r jsonb; k text; v jsonb; ob jsonb; nb jsonb; big jsonb;
begin
  if n->'__allowShrink' = 'true'::jsonb then
    return n - '__allowShrink';
  end if;
  n := n - '__allowShrink';
  r := o || n;
  foreach k in array array['ans','done','pick'] loop
    r := jsonb_set(r, array[k],
      coalesce(case when jsonb_typeof(o->k) = 'object' then o->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->k) = 'object' then n->k end, '{}'::jsonb));
  end loop;
  -- pos: union, newer "at" wins per key
  v := coalesce(case when jsonb_typeof(o->'pos') = 'object' then o->'pos' end, '{}'::jsonb);
  for k, big in select key, value from jsonb_each(
      coalesce(case when jsonb_typeof(n->'pos') = 'object' then n->'pos' end, '{}'::jsonb)) loop
    if not (v ? k)
       or coalesce(case when big->>'at' ~ '^[0-9]+$' then (big->>'at')::bigint end, 0)
          >= coalesce(case when (v->k)->>'at' ~ '^[0-9]+$'
                            then ((v->k)->>'at')::bigint end, 0) then
      v := jsonb_set(v, array[k], big);
    end if;
  end loop;
  r := jsonb_set(r, array['pos'], v);
  -- exams: union by subject|at|score|total, new copy wins
  select coalesce(jsonb_agg(e order by e->>'subject', e->>'at'), '[]'::jsonb) into v
  from (select distinct on (key) e from (
          select 1 as src, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','') as key
          from jsonb_array_elements(
            case when jsonb_typeof(o->'exams') = 'array' then o->'exams' else '[]'::jsonb end) e
          union all
          select 2, e,
                 coalesce(e->>'subject','') || '|' || coalesce(e->>'at', e->>'date','')
                 || '|' || coalesce(e->>'score','') || '|' || coalesce(e->>'total','')
          from jsonb_array_elements(
            case when jsonb_typeof(n->'exams') = 'array' then n->'exams' else '[]'::jsonb end) e
        ) s order by key, src desc) t;
  r := jsonb_set(r, array['exams'], v);
  -- examWrong: union per subject; lastExamQ: shallow union
  v := '{}'::jsonb;
  for k in select distinct key from (
      select key from jsonb_each(coalesce(case when jsonb_typeof(o->'examWrong') = 'object'
        then o->'examWrong' end, '{}'::jsonb))
      union
      select key from jsonb_each(coalesce(case when jsonb_typeof(n->'examWrong') = 'object'
        then n->'examWrong' end, '{}'::jsonb))) s loop
    v := jsonb_set(v, array[k], coalesce((
      select jsonb_agg(distinct x) from (
        select x from jsonb_array_elements(
          case when jsonb_typeof((o->'examWrong')->k) = 'array'
               then (o->'examWrong')->k else '[]'::jsonb end) x
        union
        select x from jsonb_array_elements(
          case when jsonb_typeof((n->'examWrong')->k) = 'array'
               then (n->'examWrong')->k else '[]'::jsonb end) x) u), '[]'::jsonb));
  end loop;
  if v <> '{}'::jsonb then r := jsonb_set(r, array['examWrong'], v); end if;
  if o ? 'lastExamQ' or n ? 'lastExamQ' then
    r := jsonb_set(r, array['lastExamQ'],
      coalesce(case when jsonb_typeof(o->'lastExamQ') = 'object' then o->'lastExamQ' end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(n->'lastExamQ') = 'object' then n->'lastExamQ' end, '{}'::jsonb));
  end if;
  -- big: shallow union + sub-unions, bonus keeps the max
  ob := coalesce(case when jsonb_typeof(o->'big') = 'object' then o->'big' end, '{}'::jsonb);
  nb := coalesce(case when jsonb_typeof(n->'big') = 'object' then n->'big' end, '{}'::jsonb);
  big := ob || nb;
  foreach k in array array['notes','flashKnown'] loop
    big := jsonb_set(big, array[k],
      coalesce(case when jsonb_typeof(ob->k) = 'object' then ob->k end, '{}'::jsonb)
      || coalesce(case when jsonb_typeof(nb->k) = 'object' then nb->k end, '{}'::jsonb));
  end loop;
  select coalesce(jsonb_agg(distinct x), '[]'::jsonb) into v from (
    select x from jsonb_array_elements(
      case when jsonb_typeof(ob->'days') = 'array' then ob->'days' else '[]'::jsonb end) x
    union
    select x from jsonb_array_elements(
      case when jsonb_typeof(nb->'days') = 'array' then nb->'days' else '[]'::jsonb end) x) u;
  big := jsonb_set(big, array['days'], v);
  foreach k in array array['ledger','rooms','challenges'] loop
    select coalesce(jsonb_agg(e), '[]'::jsonb) into v
    from (select distinct on (key) e from (
            select 1 as src, e, coalesce(e->>'id', e::text) as key
            from jsonb_array_elements(
              case when jsonb_typeof(ob->k) = 'array' then ob->k else '[]'::jsonb end) e
            union all
            select 2, e, coalesce(e->>'id', e::text)
            from jsonb_array_elements(
              case when jsonb_typeof(nb->k) = 'array' then nb->k else '[]'::jsonb end) e
          ) s order by key,
              -- Edit 116: for the points ledger, a copy that still carries
              -- its original timestamp beats a copy edit 115 zeroed (t=0),
              -- so a device that opened edit 115 cannot destroy the
              -- evidence the v116 restore needs.
              (case when k = 'ledger'
                     and coalesce(e->>'t','') ~ '^[0-9]+$'
                     and (e->>'t')::bigint > 0 then 1 else 0 end) desc,
              src desc) t;
    big := jsonb_set(big, array[k], v);
  end loop;
  big := jsonb_set(big, array['bonus'], to_jsonb(greatest(
    coalesce(case when ob->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (ob->>'bonus')::numeric end, 0),
    coalesce(case when nb->>'bonus' ~ '^-?[0-9]+(\.[0-9]+)?$'
                  then (nb->>'bonus')::numeric end, 0))));
  r := jsonb_set(r, array['big'], big);
  return r;
end $$;

-- 2) Reconstruct genuine earning from the progress ledgers and restore
--    those rows in points_ledger with their original timestamps.
with raw as (
  select p.name as name, e as e
    from public.progress p,
         jsonb_array_elements(case when jsonb_typeof(p.data->'big'->'ledger')='array' then p.data->'big'->'ledger' else '[]'::jsonb end) e
  union all
  select case ap.aid when 'elsamahy' then 'السماحي'
                     when 'yassmen' then 'ياسمين'
                     when 'elhalawany' then 'الحلواني' else ap.aid end,
         e
    from public.admin_progress ap,
         jsonb_array_elements(case when jsonb_typeof(ap.data->'big'->'ledger')='array' then ap.data->'big'->'ledger' else '[]'::jsonb end) e
),
entries as (
  select name,
         e->>'id' as id,
         e->>'subject' as subject,
         (e->>'pts')::int as pts,
         (e->>'t')::bigint as t_ms
    from raw
   where e->>'id' is not null and e->>'subject' is not null
     and coalesce(e->>'pts','') ~ '^-?[0-9]+$'
     and coalesce(e->>'t','') ~ '^[0-9]+$'
),
-- Recorded total per subject before the current week (Mon 2026-12-21
-- 00:00 Africa/Cairo): seed baseline + dated entries before the window.
-- adj82 rows are excluded: they are unrecorded-remainder plugs, some of
-- them created by the leak itself, so they must not move the anchor.
anchor as (
  select name, subject, sum(pts) as base
    from entries
   where (id like 'seed82-%')
      or (t_ms > 0 and t_ms < extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
          and id not like 'adj82-%' and id not like 'seed%')
   group by name, subject
),
cand as (
  select en.name, en.id, en.subject, en.pts, en.t_ms,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[1]::int as frm,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[2]::int as too,
         (regexp_match(en.id, '^d-[a-z]+-(-?[0-9]+)-(-?[0-9]+)-([0-9]{4}-[0-9]{2}-[0-9]{2})$'))[3] as day
    from entries en
   where en.id ~ '^d-[a-z]+--?[0-9]+--?[0-9]+-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     and en.t_ms >= extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
     and abs(en.pts) between 1 and 60
),
valid as (
  select * from cand
   where too - frm = pts
     and day = to_char(to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo','YYYY-MM-DD')
),
marked as (
  select v.*,
         lag(v.too) over w as prev_too,
         case when lag(v.too) over w is distinct from v.frm then 1 else 0 end as is_break
    from valid v
  window w as (partition by v.name, v.subject order by v.t_ms, v.frm)
),
chained as (
  select m.*,
         sum(m.is_break) over (partition by m.name, m.subject
                               order by m.t_ms, m.frm
                               rows between unbounded preceding and current row) as run_id
    from marked m
),
runs as (
  select name, subject, run_id,
         count(*) as n,
         sum(pts) as run_pts,
         min(frm) filter (where prev_too is distinct from frm) as first_frm,
         (max(t_ms) - min(t_ms)) / 60000.0 as minutes
    from chained
   group by name, subject, run_id
),
genuine_runs as (
  select r.name, r.subject, r.run_id
    from runs r
    left join anchor a on a.name = r.name and a.subject = r.subject
   where (r.n >= 3 and r.run_pts <= 60 + 150 * r.minutes)
      or (r.n < 3 and r.run_pts between 1 and 120
          and r.first_frm = coalesce(a.base, 0))
),
genuine as (
  select c.name, c.id, c.subject, c.pts, c.t_ms
    from chained c
    join genuine_runs g
      on g.name = c.name and g.subject = c.subject and g.run_id = c.run_id
  union all
  -- Daily-challenge bonus: paid once per day by construction.
  select name, id, subject, pts, t_ms
    from entries
   where id ~ '^bonus-daily-[0-9]{4}-[0-9]{2}-[0-9]{2}$'
     and subject = 'bonus' and pts between 1 and 50
     and t_ms >= extract(epoch from timestamptz '2026-12-21 00:00:00+02') * 1000
     and substring(id from 13) =
         to_char(to_timestamp(t_ms/1000.0) at time zone 'Africa/Cairo','YYYY-MM-DD')
)
insert into public.points_ledger (id, name, subject, pts, at)
select distinct on (name, id) name || ':' || id, name, subject, pts,
       to_timestamp(t_ms/1000.0)
  from genuine
 order by name, id, t_ms
on conflict (id) do update set at = excluded.at, pts = excluded.pts;

-- 3) Sync functions: a restored old-format row keeps its timestamp when an
--    old client re-sends it (conflict = do nothing); a NEW old-format row
--    nobody validated still lands as epoch, exactly like v115.
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;


-- ===================== v117: weekly/monthly include the baseline =====================
-- Same onyx_leaderboard as v94/v116, plus: when the period starts at or
-- before site launch (2026-12-24 00:00 Africa/Cairo), the undated
-- remainder (computed - all dated non-seed rows) counts in the period,
-- because it was necessarily earned after launch, inside that week/month.
-- Daily after launch day: p_from > launch, remainder excluded, no leak.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language sql stable security definer set search_path = public, extensions as $$
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
  from (
    select a.name as name,
           least(a.computed, greatest(0, coalesce(l.period_pts, 0)
             + case when p_from <= timestamptz '2026-12-24 00:00:00+02'
                    then greatest(0, a.computed - coalesce(l.dated_all, 0))
                    else 0 end))::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where at > 'epoch'::timestamptz
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as dated_all
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t
$$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;


-- ===================== v118: exact midnight-baseline period boards =====================
create table if not exists public.points_baseline (
  day date not null,
  name text not null,
  subject text not null,
  total int not null,
  created_at timestamptz not null default now(),
  primary key (day, name, subject)
);
alter table public.points_baseline enable row level security;
revoke all on public.points_baseline from anon, authenticated;

-- Capture the midnight baseline for a Cairo day (idempotent): for every
-- account and subject, baseline = computed total now minus trusted dated
-- ledger rows since that midnight. Called lazily by the leaderboard and
-- the points-sync functions, and hourly by pg_cron when available, so
-- the first capture of a day is exact whenever it happens that day.
create or replace function public.onyx_snapshot_baseline(p_day date)
returns void language plpgsql security definer set search_path = public, extensions as $$
declare v_from timestamptz := (p_day::timestamp at time zone 'Africa/Cairo');
begin
  insert into public.points_baseline (day, name, subject, total)
  select p_day, a.name, subj.subject,
         greatest(0, (case when subj.subject = 'all'
                           then public.onyx_progress_points(a.data)
                           else public.onyx_subject_points(a.data, subj.subject) end)
                     - coalesce((select sum(l.pts) from public.points_ledger l
                                  where l.name = a.name and l.at >= v_from
                                    and l.id not like '%:seed82-%'
                                    and l.id not like '%:adj82-%'
                                    and l.id not like '%:seed%'
                                    and (subj.subject = 'all' or l.subject = subj.subject)), 0))::int
  from (
    select s.name as name, coalesce(p.data, '{}'::jsonb) as data
      from public.students s left join public.progress p on p.name = s.name
    union all
    select case ap.aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else ap.aid end,
           ap.data
      from public.admin_progress ap
  ) a
  cross join (select unnest(array['all','programming','cs','is','physics',
                                   'calculus','math','english']) as subject) subj
  on conflict (day, name, subject) do nothing;
end $$;
revoke execute on function public.onyx_snapshot_baseline(date) from public, anon, authenticated;

-- Hourly capture so a baseline exists even if nobody opens the board
-- (best effort: if pg_cron is unavailable the lazy capture still works).
do $$ begin
  begin create extension if not exists pg_cron;
  exception when others then null; end;
  begin perform cron.schedule('onyx-midnight-baseline', '5 * * * *',
    'select public.onyx_snapshot_baseline((now() at time zone ''Africa/Cairo'')::date)');
  exception when others then null; end;
end $$;

-- One-time seed for today, 2026-12-26: first capture everyone by the
-- derivation above (preserves every other account's current daily),
-- then set the printed-yesterday top 10 to their exact PDF totals.
select public.onyx_snapshot_baseline(date '2026-12-26');
insert into public.points_baseline (day, name, subject, total) values
  (date '2026-12-26', 'السماحي', 'all', 2030),
  (date '2026-12-26', 'Mazen Waled Kandil', 'all', 1440),
  (date '2026-12-26', 'زياد', 'all', 1410),
  (date '2026-12-26', 'حسن لهله', 'all', 390),
  (date '2026-12-26', 'محمد صميده', 'all', 260),
  (date '2026-12-26', 'طاهر رضوان', 'all', 110),
  (date '2026-12-26', 'آية', 'all', 90),
  (date '2026-12-26', 'كيرلس هانى', 'all', 70),
  (date '2026-12-26', 'Abdalrhman', 'all', 50),
  (date '2026-12-26', 'عبدالرحمن', 'all', 40),
  (date '2026-12-26', 'Youseef', 'all', 60),
  (date '2026-12-26', 'Naglaa', 'all', 20),
  (date '2026-12-26', '𝓢𝓱𝓪𝓱𝓸𝓭𝓪 ♡', 'all', 20)
on conflict (day, name, subject) do nothing; -- v132: never rewrite a captured baseline on re-run

-- Points sync also captures today's baseline (before the new rows land,
-- derivation subtracts dated rows, so order does not matter).
create or replace function public.onyx_points_sync(p_name text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  perform public.onyx_snapshot_baseline((now() at time zone 'Africa/Cairo')::date);
  insert into public.points_ledger (id, name, subject, pts, at)
  select p_name || ':' || (e->>'id'), p_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_points_sync(text,text,jsonb) to anon, authenticated;

create or replace function public.onyx_admin_points_sync(p_aid text, p_token text, p_events jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare v_name text;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  if p_events is null or jsonb_typeof(p_events) <> 'array' then return false; end if;
  v_name := case p_aid when 'elsamahy' then 'السماحي'
                       when 'yassmen' then 'ياسمين'
                       when 'elhalawany' then 'الحلواني' else null end;
  if v_name is null then return false; end if;
  perform public.onyx_snapshot_baseline((now() at time zone 'Africa/Cairo')::date);
  insert into public.points_ledger (id, name, subject, pts, at)
  select v_name || ':' || (e->>'id'), v_name, e->>'subject',
         least(greatest((e->>'pts')::int, -100000), 100000),
         case when (e->>'id') like 'd115-%' and (e->>'pts')::int <= 60
                   or (e->>'id') like 'bonus115-%'
              then to_timestamp(((e->>'t')::bigint) / 1000.0)
              else 'epoch'::timestamptz end
  from jsonb_array_elements(p_events) e
  where e->>'id' is not null and e->>'subject' is not null
  on conflict (id) do update set at = excluded.at
    where excluded.at = 'epoch'::timestamptz
      and public.points_ledger.at = 'epoch'::timestamptz;
  return true;
end $$;
revoke execute on function public.onyx_admin_points_sync(text,text,jsonb) from public;
grant execute on function public.onyx_admin_points_sync(text,text,jsonb) to anon, authenticated;

-- Leaderboard: a period starting at a Cairo midnight on/after
-- 2026-12-26 (daily, and weekly/monthly from their next period) is
-- computed total minus the stored midnight baseline -- exact, no leak,
-- no loss. Older period starts keep the v117 calculation.
create or replace function public.onyx_leaderboard(p_subject text, p_from timestamptz)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare
  v_day date := (p_from at time zone 'Africa/Cairo')::date;
  v_baseline boolean := p_from = (v_day::timestamp at time zone 'Africa/Cairo')
                        and v_day >= date '2026-12-25';
  v_result jsonb;
begin
  if v_baseline then
    perform public.onyx_snapshot_baseline(v_day);
  end if;
  select coalesce(jsonb_agg(row_to_json(t)::jsonb order by t.pts desc, t.solved desc, t.name), '[]'::jsonb)
    into v_result
  from (
    select a.name as name,
           (case when v_baseline and b.total is not null
                 then least(a.computed, greatest(0, a.computed - b.total))
                 else least(a.computed, greatest(0, coalesce(l.period_pts, 0)
                   + case when p_from <= timestamptz '2026-12-24 00:00:00+02'
                          then greatest(0, a.computed - coalesce(l.dated_all, 0))
                          else 0 end))
            end)::int as pts,
           a.computed as computed, a.solved as solved, a.avatar as avatar,
           a.right_n as right, a.done_n as done_n, a.exams_n as exams_n,
           a.bonus as bonus, a.days as days
    from (
      select s.name as name,
             case when p_subject = 'all' then public.onyx_progress_points(coalesce(p.data,'{}'::jsonb))
                  else public.onyx_subject_points(coalesce(p.data,'{}'::jsonb), p_subject) end as computed,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0) as solved,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'ans')='object' then p.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0) as right_n,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(p.data->'done')='object' then p.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0) as done_n,
             case when jsonb_typeof(p.data->'exams')='array'
                  then jsonb_array_length(p.data->'exams') else 0 end as exams_n,
             case when jsonb_typeof(p.data->'big'->'bonus')='number'
                  then (p.data->'big'->>'bonus')::int else 0 end as bonus,
             coalesce(p.data->'big'->'days', '[]'::jsonb) as days,
             p.data->'big'->>'avatar' as avatar
      from public.students s
      left join public.progress p on p.name = s.name
      union all
      select case ap.aid when 'elsamahy' then 'السماحي'
                         when 'yassmen' then 'ياسمين'
                         when 'elhalawany' then 'الحلواني' else ap.aid end,
             case when p_subject = 'all' then public.onyx_progress_points(ap.data)
                  else public.onyx_subject_points(ap.data, p_subject) end,
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where p_subject='all' or key like p_subject || 'q%'),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'ans')='object' then ap.data->'ans' else '{}'::jsonb end)
               where value = 'true'::jsonb
                 and (p_subject='all' or key like p_subject || 'q%')),0),
             coalesce((select count(*)::int from jsonb_each(
               case when jsonb_typeof(ap.data->'done')='object' then ap.data->'done' else '{}'::jsonb end)
               where value = 'true'::jsonb),0),
             case when jsonb_typeof(ap.data->'exams')='array'
                  then jsonb_array_length(ap.data->'exams') else 0 end,
             case when jsonb_typeof(ap.data->'big'->'bonus')='number'
                  then (ap.data->'big'->>'bonus')::int else 0 end,
             coalesce(ap.data->'big'->'days', '[]'::jsonb),
             ap.data->'big'->>'avatar'
      from public.admin_progress ap
    ) a
    left join public.points_baseline b
      on v_baseline and b.day = v_day and b.name = a.name and b.subject = p_subject
    left join (
      select name,
             sum(pts) filter (where at >= p_from
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as period_pts,
             sum(pts) filter (where at > 'epoch'::timestamptz
               and id not like '%:seed82-%'
               and id not like '%:adj82-%'
               and id not like '%:seed%'
               and (p_subject = 'all' or subject = p_subject)) as dated_all
      from public.points_ledger group by name
    ) l on l.name = a.name
    where a.name !~* '^(code_draft(_[0-9]+)?|reemtest|test|tester|demo)$'
    order by pts desc, solved desc, a.name
    limit 200
  ) t;
  return v_result;
end $$;
revoke execute on function public.onyx_leaderboard(text, timestamptz) from public;
grant execute on function public.onyx_leaderboard(text, timestamptz) to anon, authenticated;

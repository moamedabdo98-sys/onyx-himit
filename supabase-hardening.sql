-- ONYX HIMIT — hardening (run ONCE: Supabase -> SQL Editor -> New query -> paste all -> Run)
-- Creates RPC functions as the only door, then closes the open anon table policies.
-- Existing students/messages/progress rows are not touched.

create extension if not exists pgcrypto;

alter table public.students add column if not exists session_hash text;
alter table public.students add column if not exists session_exp timestamptz;
alter table public.messages add column if not exists pinned boolean not null default false;

create table if not exists public.admins (
  id text primary key,
  pass_hash text not null,
  session_hash text,
  session_exp timestamptz
);
alter table public.admins enable row level security;

insert into public.admins (id, pass_hash) values
  ('yassmen',    '31e1eec536024bce2862c23aca6f13df83a23dec9f238a61bc5a38fe8aa772ae'),
  ('elsamahy',   '257d5f9345b0556949dae1d4f2e152f9388833162b88f44e0cabbada88b3d049'),
  ('elhalawany', '4b8ccf33788612c6b6455c22e2be994e615dae5c39c4d1c826d931da5738d917')
on conflict (id) do update set pass_hash = excluded.pass_hash;

create or replace function public.onyx_sha(t text) returns text
language sql stable security definer set search_path = public, extensions as
$$ select encode(digest(t, 'sha256'), 'hex') $$;

create or replace function public.onyx_student_ok(p_name text, p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as
$$ select coalesce((select session_hash = public.onyx_sha(p_token) and session_exp > now()
                    from public.students where name = p_name), false) $$;

create or replace function public.onyx_admin_ok(p_aid text, p_token text) returns boolean
language sql stable security definer set search_path = public, extensions as
$$ select coalesce((select session_hash = public.onyx_sha(p_token) and session_exp > now()
                    from public.admins where id = p_aid), false) $$;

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
  select data into prog from public.progress where name = p_name;
  return jsonb_build_object('status','ok','token',tok,'progress',prog);
end $$;

create or replace function public.onyx_save_progress(p_name text, p_token text, p_data jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not public.onyx_student_ok(p_name, p_token) then return false; end if;
  if p_data is null or pg_column_size(p_data) > 500000 then return false; end if;
  insert into public.progress (name, data, updated_at) values (p_name, p_data, now())
  on conflict (name) do update set data = excluded.data, updated_at = now();
  return true;
end $$;

create or replace function public.onyx_send_message(p_name text, p_aid text, p_token text, p_msg text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if p_msg is null or length(trim(p_msg)) = 0 or length(p_msg) > 2000 then return false; end if;
  if not (public.onyx_student_ok(p_name, p_token) or public.onyx_admin_ok(p_aid, p_token)) then
    return false;
  end if;
  insert into public.messages (user_name, msg) values (coalesce(nullif(trim(p_name),''),'زائر'), p_msg);
  return true;
end $$;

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
  return n > 0;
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
  return jsonb_build_object('status','ok','token',tok);
end $$;

create or replace function public.onyx_admin_data(p_aid text, p_token text) returns jsonb
language plpgsql stable security definer set search_path = public, extensions as $$
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  return jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object('name',name,'created_at',created_at)
                                            order by created_at desc) from public.students), '[]'::jsonb),
    'messages', coalesce((select jsonb_agg(jsonb_build_object('id',id,'user_name',user_name,'msg',msg,
                                            'created_at',created_at,'pinned',pinned)
                                            order by pinned desc, created_at desc) from public.messages), '[]'::jsonb));
end $$;

create or replace function public.onyx_admin_pin(p_aid text, p_token text, p_id bigint, p_pinned boolean)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  update public.messages set pinned = p_pinned where id = p_id;
  get diagnostics n = row_count;
  return n > 0;
end $$;

create or replace function public.onyx_admin_delete_message(p_aid text, p_token text, p_id bigint)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  delete from public.messages where id = p_id;
  get diagnostics n = row_count;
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
  return code;
end $$;

create or replace function public.onyx_admin_reset_user(p_aid text, p_token text, p_name text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare n int;
begin
  if not public.onyx_admin_ok(p_aid, p_token) then return false; end if;
  delete from public.progress where name = p_name;
  delete from public.students where name = p_name;
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke execute on function public.onyx_sha(text) from public, anon, authenticated;
revoke execute on function public.onyx_student_ok(text,text) from public, anon, authenticated;
revoke execute on function public.onyx_admin_ok(text,text) from public, anon, authenticated;

revoke execute on function public.onyx_login(text,text) from public;
revoke execute on function public.onyx_save_progress(text,text,jsonb) from public;
revoke execute on function public.onyx_send_message(text,text,text,text) from public;
revoke execute on function public.onyx_recover(text,text,text) from public;
revoke execute on function public.onyx_admin_login(text,text) from public;
revoke execute on function public.onyx_admin_data(text,text) from public;
revoke execute on function public.onyx_admin_pin(text,text,bigint,boolean) from public;
revoke execute on function public.onyx_admin_delete_message(text,text,bigint) from public;
revoke execute on function public.onyx_admin_issue_reset(text,text,text) from public;
revoke execute on function public.onyx_admin_reset_user(text,text,text) from public;

grant execute on function public.onyx_login(text,text) to anon, authenticated;
grant execute on function public.onyx_save_progress(text,text,jsonb) to anon, authenticated;
grant execute on function public.onyx_send_message(text,text,text,text) to anon, authenticated;
grant execute on function public.onyx_recover(text,text,text) to anon, authenticated;
grant execute on function public.onyx_admin_login(text,text) to anon, authenticated;
grant execute on function public.onyx_admin_data(text,text) to anon, authenticated;
grant execute on function public.onyx_admin_pin(text,text,bigint,boolean) to anon, authenticated;
grant execute on function public.onyx_admin_delete_message(text,text,bigint) to anon, authenticated;
grant execute on function public.onyx_admin_issue_reset(text,text,text) to anon, authenticated;
grant execute on function public.onyx_admin_reset_user(text,text,text) to anon, authenticated;

-- Close the open doors: no direct anon access to any table any more.
drop policy if exists "anon all students" on public.students;
drop policy if exists "anon all messages" on public.messages;
drop policy if exists "anon all progress" on public.progress;
revoke all on public.students, public.messages, public.progress, public.admins
  from anon, authenticated;

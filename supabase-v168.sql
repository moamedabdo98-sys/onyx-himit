-- ONYX v168 -- run this file ONCE in Supabase SQL Editor.
--
-- Edit 168 (Abouda's explicit order, 2026-12-31): PRIMARY ADMIN only
-- can view any student's recent exam results (subject, label, score,
-- total, pct, duration, timestamp, points earned, difficulty split).
-- Read-only: one new STABLE function, no tables changed, no points /
-- progress / leaderboard logic touched. Other admins (Yassmen,
-- El-Halawany) and students get null from this function.
-- Safe to re-run.

create or replace function public.onyx_admin_student_exams(p_aid text, p_token text, p_name text)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare v_data jsonb; v_name text;
begin
  if p_aid <> 'elsamahy' or not public.onyx_admin_ok(p_aid, p_token) then return null; end if;
  select s.name, coalesce(p.data, '{}'::jsonb)
    into v_name, v_data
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
  end if;
  return coalesce((
    select jsonb_agg(e order by case when e->>'at' ~ '^[0-9]+$' then (e->>'at')::bigint else 0 end desc)
    from (
      select jsonb_build_object(
               'subject', x->>'subject',
               'label',   x->>'label',
               'score',   x->'score',
               'total',   x->'total',
               'pct',     x->'pct',
               'secs',    x->'secs',
               'at',      x->'at',
               'pts',     x->'pts',
               'hints',   x->'hints',
               'diff',    x->'diff') as e
      from jsonb_array_elements(
             case when jsonb_typeof(v_data->'exams') = 'array'
                  then v_data->'exams' else '[]'::jsonb end) x
      order by case when x->>'at' ~ '^[0-9]+$' then (x->>'at')::bigint else 0 end desc
      limit 50
    ) t
  ), '[]'::jsonb);
end $$;
revoke execute on function public.onyx_admin_student_exams(text, text, text) from public;
grant execute on function public.onyx_admin_student_exams(text, text, text) to anon, authenticated;

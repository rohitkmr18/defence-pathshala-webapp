-- Staging only. Makes each course's first lesson fully free: its video, revision sheet and
-- practice quiz. Read-only for learners: nothing is stored and no access row is created.
-- Apply after store.sql. Run once; safe to re-run.
create or replace function public.dp_learn_free(p_sku text, p_action text default 'open', p_answers jsonb default null)
returns jsonb language plpgsql security definer set search_path = pg_catalog, dp_learn as $$
declare v_module text; v_lesson text; v_quiz text; n int; points int; review jsonb;
begin
  if p_sku is null or p_sku not in ('physics', 'biology', 'chemistry') then raise insufficient_privilege; end if;
  select c.module into v_module from included i join curriculum c using (course)
   where i.sku = p_sku order by i.course, c.ordinal limit 1;
  select lesson into v_lesson from activity where module = v_module order by ordinal limit 1;
  select id into v_quiz from activity where module = v_module and lesson = v_lesson and kind = 'quiz' order by ordinal limit 1;
  if p_action = 'open' then
    return jsonb_build_object(
      'lesson', v_lesson,
      'module', (select title from module where id = v_module),
      'video', (select assets[1] from activity where module = v_module and lesson = v_lesson and kind = 'video' order by ordinal limit 1),
      'duration', (select duration from activity where module = v_module and lesson = v_lesson and kind = 'video' order by ordinal limit 1),
      'reading', coalesce((select to_jsonb(assets) from activity where module = v_module and lesson = v_lesson and kind = 'reading' order by ordinal limit 1), '[]'::jsonb),
      'questions', coalesce((select jsonb_agg(jsonb_build_object('stem', stem, 'options', options) order by ordinal) from question where activity = v_quiz), '[]'::jsonb));
  elsif p_action = 'check' then
    select count(*), count(*) filter (where p_answers -> (i::int - 1) = to_jsonb(correct)),
           jsonb_agg(jsonb_build_object('correct', correct, 'explanation', explanation) order by i)
      into n, points, review
      from (select row_number() over (order by ordinal) i, correct, explanation from question where activity = v_quiz) q;
    if n = 0 or jsonb_typeof(p_answers) is distinct from 'array' or jsonb_array_length(p_answers) <> n then
      raise invalid_parameter_value;
    end if;
    return jsonb_build_object('score', points, 'total', n, 'review', review);
  end if;
  raise invalid_parameter_value;
end $$;
revoke all on function public.dp_learn_free(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.dp_learn_free(text, text, jsonb) to service_role;

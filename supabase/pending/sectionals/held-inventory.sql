-- Draft staging-only migration; do not run on the production project.
-- Private inventory is separate from public PYQ and full-mock catalogues.
begin;

create schema if not exists dp_sectional;
revoke all on schema dp_sectional from public, anon, authenticated;

create table if not exists dp_sectional.release (
  release_id text primary key check (release_id ~ '^[a-z0-9][a-z0-9-]{2,70}$'),
  source_lock_sha256 text not null check (source_lock_sha256 ~ '^[a-f0-9]{64}$'),
  state text not null default 'held' check (state in ('held', 'active', 'retired')),
  imported_at timestamptz not null default now()
);
create table if not exists dp_sectional.fixed_set (
  release_id text not null references dp_sectional.release (release_id),
  set_id text not null check (set_id ~ '^[A-Za-z0-9][A-Za-z0-9._-]{2,100}$'),
  subject text not null check (length(trim(subject)) > 0),
  topic text not null check (length(trim(topic)) > 0),
  kind text not null check (kind in ('mixed', 'topic')),
  eligible_exams text[] not null check (
    cardinality(eligible_exams) > 0 and eligible_exams <@ array['NDA','CDS','CAPF','AFCAT']::text[]
  ),
  slot integer not null check (slot > 0),
  content_sha256 text not null check (content_sha256 ~ '^[a-f0-9]{64}$'),
  primary key (release_id, set_id)
);
create table if not exists dp_sectional.set_question (
  release_id text not null,
  set_id text not null,
  position integer not null check (position between 1 and 25),
  question_id text not null,
  body jsonb not null,
  primary key (release_id, set_id, position),
  unique (release_id, question_id),
  foreign key (release_id, set_id) references dp_sectional.fixed_set (release_id, set_id)
);

alter table dp_sectional.release enable row level security;
alter table dp_sectional.fixed_set enable row level security;
alter table dp_sectional.set_question enable row level security;
revoke all on all tables in schema dp_sectional from public, anon, authenticated;

-- Owner-run intake, no browser/learner grant. Receives one prepared fixed set.
-- Re-running exact content is safe; changes require a new release ID.
-- Active/retired releases reject all imports; this routine cannot activate anything.
create or replace function dp_sectional.import_held_set(
  p_release_id text, p_source_lock_sha256 text, p_envelope_sha256 text, p_set jsonb
) returns text language plpgsql security invoker
set search_path = pg_catalog, dp_sectional
as $$
declare
  v_state text;
  v_lock text;
  v_id text := p_set->>'setId';
  v_digest text;
  v_existing text;
  v_exams text[];
begin
  v_digest := encode(sha256(convert_to(p_set::text, 'UTF8')), 'hex');
  if p_set is null or v_digest is distinct from p_envelope_sha256 then
    raise exception 'Sectional import checksum mismatch';
  end if;
  if jsonb_typeof(p_set->'questions') is distinct from 'array'
     or jsonb_typeof(p_set->'eligibleExams') is distinct from 'array' then
    raise exception 'Sectional import requires question and eligibility arrays';
  end if;
  v_exams := array(select distinct jsonb_array_elements_text(p_set->'eligibleExams') order by 1);
  if cardinality(v_exams) = 0 or not v_exams <@ array['NDA','CDS','CAPF','AFCAT']::text[] then
    raise exception 'Sectional import exam eligibility is invalid';
  end if;
  if jsonb_array_length(p_set->'questions') <> 25 or exists (
    select 1 from jsonb_array_elements(p_set->'questions') q(body)
    where nullif(trim(body->>'question_id'), '') is null or nullif(trim(body->>'stem'), '') is null
       or jsonb_typeof(body->'options') is distinct from 'object'
       or not (body->'options' ?& array['A','B','C','D'])
       or coalesce(body->>'answer', '') not in ('A','B','C','D')
       or exists (
         select 1 from unnest(array['A','B','C','D']) a(letter)
         where jsonb_typeof((body->'options')->a.letter) is distinct from 'string'
            or nullif(trim((body->'options')->>a.letter), '') is null
       )
       or jsonb_typeof(body->'exam_tags') is distinct from 'array'
       or exists (
         select 1 from unnest(v_exams) e(exam)
         where not ((body->'exam_tags') ? (case e.exam when 'CAPF' then 'CAPF-AC' else e.exam end))
       )
  ) then
    raise exception 'Sectional import requires 25 valid, eligible questions';
  end if;
  insert into dp_sectional.release(release_id, source_lock_sha256)
    values (p_release_id, p_source_lock_sha256) on conflict do nothing;
  select state, source_lock_sha256 into v_state,v_lock
    from dp_sectional.release where release_id = p_release_id for update;
  if v_state is distinct from 'held' or v_lock is distinct from p_source_lock_sha256 then
    raise exception 'Sectional release is not held or the source lock changed';
  end if;
  select content_sha256 into v_existing from dp_sectional.fixed_set
    where release_id = p_release_id and set_id = v_id;
  if found then
    if v_existing is distinct from v_digest or (
      select count(*) from dp_sectional.set_question q
      where q.release_id=p_release_id and q.set_id=v_id
        and q.body=p_set->'questions'->(q.position-1)
    ) <> 25 then raise exception 'Sectional set does not match existing private inventory'; end if;
    return 'unchanged';
  end if;
  insert into dp_sectional.fixed_set(release_id,set_id,subject,topic,kind,eligible_exams,slot,content_sha256)
    values (p_release_id,v_id,p_set->>'subject',p_set->>'topic',p_set->>'kind',v_exams,(p_set->>'slot')::integer,v_digest);
  insert into dp_sectional.set_question(release_id,set_id,position,question_id,body)
    select p_release_id,v_id,ord::integer,body->>'question_id',body
    from jsonb_array_elements(p_set->'questions') with ordinality q(body,ord);
  return 'held';
end;
$$;
revoke all on function dp_sectional.import_held_set(text,text,text,jsonb) from public, anon, authenticated;

commit;

-- The paid-mock funnel. Run as a DB operator; no grants, writes, or external exports.
begin transaction read only;
set local statement_timeout = '20s';

with parameters as (
  select now() - interval '14 days' as cohort_from,
         now() - interval '7 days' as cohort_until,
         interval '7 days' as conversion_window,
         5 as minimum_group
), practice_results as (
  select s.user_id, s.completed_at, p.conversion_window,
    case
      when jsonb_typeof(s.filters->'exams') = 'array' then
        case when jsonb_array_length(s.filters->'exams') = 1 then
          case upper(s.filters->'exams'->>0)
            when 'NDA' then 'NDA' when 'CDS' then 'CDS'
            when 'CAPF' then 'CAPF' when 'CAPF-AC' then 'CAPF' when 'AFCAT' then 'AFCAT' end
        end
    end as exam,
    case s.filters->>'origin'
      when 'home' then 'home'
      when 'seo_cds_archive' then 'pyq_archive'
      when 'seo_capf_archive' then 'pyq_archive'
      when 'seo_nda_archive' then 'pyq_archive'
      when 'seo_cds_english' then 'pyq_paper'
      when 'seo_cds_maths' then 'pyq_paper'
      when 'decode' then 'decode'
      when 'seo_cds_history' then 'seo_cds_history'
      when 'practice' then 'drill'
      when 'drill' then 'drill'
      else 'unknown'
    end as source
  from public.practice_sessions s cross join parameters p
  where s.mode in ('instant','attempt')
    and s.is_completed and s.completed_at >= p.cohort_from and s.completed_at < p.cohort_until
    and not dp_wallet.is_admin(s.user_id)
), cohort as (
  -- First drill completion per learner/exam in the window. Each learner/exam gets one source.
  select distinct on (user_id, exam)
    user_id, exam, source, completed_at, completed_at + conversion_window as deadline
  from practice_results
  order by user_id, exam, completed_at, source
), progress as (
  select c.exam, c.source, section.started_at, section.submitted_at, topup.credited_at,
    case when first_paid.started_at < c.deadline then first_paid.started_at end as paid_started_at
  from cohort c
  left join lateral (
    select min(r.started_at) as started_at, min(r.submitted_at) filter (where r.submitted_at < c.deadline) as submitted_at
    from dp_sectional.owned_attempt a
    join dp_sectional.attempt_run r on r.attempt_id = a.id and r.user_id = a.user_id and r.run_no = 1
    where a.user_id = c.user_id and a.exam = c.exam
      and r.started_at >= c.completed_at and r.started_at < c.deadline
  ) section on true
  left join lateral (
    select min(o.credited_at) as credited_at
    from dp_wallet.payment_orders o
    join dp_wallet.ledger l on l.user_id = o.user_id and l.kind = 'recharge' and l.reference = o.provider_order_id
      and l.purchased = o.purchased and l.promotional = o.promotional
    where o.user_id = c.user_id and o.provider_payment_id is not null and o.reversed_at is null
      and o.credited_at >= section.submitted_at and o.credited_at < c.deadline
  ) topup on true
  left join lateral (
    -- First actual lifetime session with a coin-purchased entitlement in this exam.
    -- Entitlements, not pre-launch sessions, resumes, or button clicks, qualify.
    select min(s.started_at) as started_at
    from (
      select m.started_at, e.created_at as unlocked_at,
        case split_part(t.paper_id, '-', 1)
          when 'cds' then 'CDS' when 'nda' then 'NDA' when 'capf' then 'CAPF' end as exam
      from dp_wallet.entitlements e
      join public.mock_sessions m on m.user_id = e.user_id and m.test_id = e.test_id
      join public.mock_tests t on t.id = m.test_id
      where e.user_id = c.user_id and e.engine = 'mock' and e.source = 'purchase'
      union all
      select a.started_at, e.created_at, 'AFCAT'
      from dp_wallet.entitlements e
      join public.afcat_sessions a on a.user_id = e.user_id and a.test_id = e.test_id
      join public.afcat_tests t on t.id = a.test_id and t.kind = 'FULL_MOCK'
      where e.user_id = c.user_id and e.engine = 'afcat' and e.source = 'purchase'
    ) s
    where s.exam = c.exam and s.started_at >= s.unlocked_at
  ) first_paid on true
)
select coalesce(exam, 'unattributed') as exam, source,
  count(*) as completed_drills,
  count(started_at) as started_sectional,
  count(submitted_at) as submitted_sectional,
  count(credited_at) as verified_topup,
  count(*) filter (where paid_started_at >= credited_at) as first_paid_full_mock
from progress
group by exam, source
having count(*) >= (select minimum_group from parameters)
order by exam, source;

rollback;

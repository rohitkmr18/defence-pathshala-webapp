-- DP Learn: what the live launch needs on top of pilot.sql, store.sql, price-199.sql and free-lesson.sql.
-- Apply only with the founder's yes, after those four. Idempotent checks guard each step.
--
-- 1. Refunds take access away: purchase.refunded_at, set by the refund webhook.
-- 2. dp_learn_ops: service-role helper for the refund webhook and the daily reconciliation.
-- 3. Purchase history and access ignore refunded purchases.
begin;

alter table dp_learn.purchase add column if not exists refunded_at timestamptz;
alter table dp_learn.purchase drop constraint if exists purchase_refund_after_payment;
alter table dp_learn.purchase add constraint purchase_refund_after_payment
  check (refunded_at is null or paid_at is not null);

create or replace view dp_learn.effective_access as
 select learner,course,max(expires_at) expires_at from (
 select * from dp_learn.access
 union all select p.learner,i.course,p.paid_at+interval '4320 hours'
 from dp_learn.purchase p join dp_learn.included i using(sku) where p.paid_at is not null and p.refunded_at is null
 union all select a.id,i.course,'infinity'::timestamptz from public.profiles a
 cross join dp_learn.included i where a.role='admin'
 ) entitlements group by learner,course;
revoke all on dp_learn.effective_access from public,anon,authenticated;

-- History shows only purchases that still count.
do $history$
declare f regprocedure := 'public.dp_learn_store(text,uuid,text,text,text,integer)'::regprocedure;
        src text := pg_get_functiondef(f);
        old text := 'from purchase where learner=p_user and paid_at is not null)';
begin
  if position('refunded_at is null' in src) > 0 then return; end if;
  if position(old in src) = 0 then raise exception 'Review dp_learn_store history changes first'; end if;
  execute replace(src, old, 'from purchase where learner=p_user and paid_at is not null and refunded_at is null)');
end $history$;

create or replace function public.dp_learn_ops(p_action text, p_payment text default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,dp_learn as $$
begin
  if p_action = 'refund' then
    if p_payment is null or p_payment !~ '^pay_[A-Za-z0-9]+$' then raise invalid_parameter_value; end if;
    update purchase set refunded_at = coalesce(refunded_at, now()) where payment = p_payment;
    return jsonb_build_object('refunded', found);
  end if;
  if p_action = 'pending' then
    -- Unpaid orders old enough that checkout has finished, young enough that Razorpay still holds them.
    return coalesce((select jsonb_agg(order_id order by created_at) from purchase
      where payment is null and created_at < now() - interval '15 minutes' and created_at > now() - interval '3 days'), '[]'::jsonb);
  end if;
  raise invalid_parameter_value;
end $$;
revoke all on function public.dp_learn_ops(text,text) from public,anon,authenticated;
grant execute on function public.dp_learn_ops(text,text) to service_role;

commit;

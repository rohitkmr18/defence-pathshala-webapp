-- Adds the Science combo: Physics, Chemistry and Biology together for ₹499 (49900 paise), 180 days.
-- Apply after pilot, store, price-199, free-lesson, chemistry and live.sql. Safe to re-run.
-- Apply BEFORE deploying the code that offers the combo: the code already live keeps working on it.
--
-- 1. Prices move into dp_learn.product, and every order remembers the amount it was opened for.
-- 2. A course can belong to its own product and to the combo.
-- 3. A refund ends access once it reaches what was paid for that order, not a fixed ₹199.
begin;

alter table dp_learn.product add column if not exists price_paise integer not null default 19900
  check (price_paise between 100 and 100000);
-- Every order so far was for one ₹199 course.
alter table dp_learn.purchase add column if not exists amount integer not null default 19900
  check (amount between 100 and 100000);

alter table dp_learn.included drop constraint included_pkey;
alter table dp_learn.included add constraint included_pkey primary key (sku, course);

insert into dp_learn.product(sku, price_paise) values ('science-combo', 49900)
  on conflict (sku) do update set price_paise = excluded.price_paise;
insert into dp_learn.included(sku, course)
  select 'science-combo', course from dp_learn.included where sku in ('physics', 'chemistry', 'biology')
  on conflict do nothing;
do $check$
begin
  if (select count(distinct i.sku) from dp_learn.included i join dp_learn.included c on c.course = i.course and c.sku = 'science-combo'
      where i.sku in ('physics', 'chemistry', 'biology')) <> 3 then
    raise exception 'The combo needs Physics, Chemistry and Biology to be loaded first';
  end if;
end $check$;

alter table dp_learn.refund_receipt drop constraint if exists refund_receipt_check;
alter table dp_learn.refund_receipt drop constraint if exists refund_receipt_amount_check;
alter table dp_learn.refund_receipt add constraint refund_receipt_amount_check check (amount between 1 and 100000);

-- False until the payment is matched to an order, so an early refund receipt waits for its capture.
create or replace function dp_learn.is_fully_refunded(p_payment text)
returns boolean language sql stable set search_path=pg_catalog,dp_learn as $$
 select coalesce((select sum(r.amount) from dp_learn.refund_receipt r where r.payment=p_payment)
   >= (select p.amount from dp_learn.purchase p where p.payment=p_payment), false)
$$;
revoke all on function dp_learn.is_fully_refunded(text) from public,anon,authenticated;

create or replace function public.dp_learn_ops(p_action text, p_payment text default null, p_receipt text default null, p_amount integer default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,dp_learn as $$
begin
  if p_action = 'refund' then
    if p_payment is null or p_payment !~ '^pay_[A-Za-z0-9]+$'
      or p_receipt is null or (p_receipt <> 'full' and p_receipt !~ '^rfnd_[A-Za-z0-9]+$')
      or p_amount is null or p_amount not between 1 and 100000 then raise invalid_parameter_value; end if;
    insert into refund_receipt(payment,receipt,amount) values (p_payment,p_receipt,p_amount)
      on conflict (payment,receipt) do nothing;
    return jsonb_build_object('recorded', true);
  end if;
  if p_action = 'pending' then
    -- Unpaid orders old enough that checkout has finished, young enough that Razorpay still holds them.
    return coalesce((select jsonb_agg(order_id order by created_at) from purchase
      where payment is null and created_at < now() - interval '15 minutes' and created_at > now() - interval '3 days'), '[]'::jsonb);
  end if;
  raise invalid_parameter_value;
end $$;
revoke all on function public.dp_learn_ops(text,text,text,integer) from public,anon,authenticated;
grant execute on function public.dp_learn_ops(text,text,text,integer) to service_role;

create or replace function public.dp_learn_store(p_action text,p_user uuid default null,p_sku text default null,
 p_order text default null,p_payment text default null,p_amount integer default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,dp_learn as $$
declare rec purchase; price integer;
begin
 if p_action='capture' then
  select * into strict rec from purchase where order_id=p_order for update;
  -- The payment must match what this order was opened for.
  if p_amount is distinct from rec.amount or p_payment is null or p_payment !~ '^pay_[A-Za-z0-9]+$'
   or (p_user is not null and p_user<>rec.learner)
   or (rec.payment is not null and rec.payment<>p_payment) then raise insufficient_privilege; end if;
  update purchase set paid_at=now(),payment=p_payment where order_id=p_order and payment is null;
  return jsonb_build_object('sku',rec.sku);
 end if;
 if p_action='history' and p_user is not null then
  return coalesce((select jsonb_agg(jsonb_build_object('sku',sku,'paid',paid_at,'expires',paid_at+interval '4320 hours') order by paid_at desc)
   from purchase where learner=p_user and paid_at is not null and refunded_at is null and not dp_learn.is_fully_refunded(payment)),'[]'::jsonb);
 end if;
 if p_action='sample' then
  return (select jsonb_build_object('trailer',p.trailer,'lesson',a.assets[1]) from product p
   join included i using(sku) join curriculum c using(course) join activity a on a.module=c.module
   where p.sku=p_sku and a.kind='video' order by i.course,c.ordinal,a.ordinal limit 1);
 end if;
 select price_paise into price from product where sku=p_sku;
 if p_user is null or price is null then raise insufficient_privilege;end if;
 -- One lock per learner, so a combo and a single course cannot be opened at the same moment.
 perform pg_advisory_xact_lock(hashtextextended(p_user::text,0));
 if p_action='owns_order' then
  return to_jsonb(exists(select from purchase where order_id=p_order and learner=p_user and sku=p_sku));
 end if;
 -- Nothing is sold twice: a course already open to the learner blocks that course and the combo.
 if p_action not in ('order','register') or p_action is null or exists(select from effective_access e join included i using(course)
 where e.learner=p_user and i.sku=p_sku and e.expires_at>now()) then raise insufficient_privilege;end if;
 select * into rec from purchase where learner=p_user and sku=p_sku and payment is null
 and created_at>now()-interval '30 minutes' order by created_at desc limit 1;
 if not found and p_action='register' then
  if p_order is null or p_order !~ '^order_[A-Za-z0-9]+$' or p_amount is distinct from price then raise invalid_parameter_value;end if;
  insert into purchase(order_id,sku,learner,amount) values(p_order,p_sku,p_user,price) returning * into rec;
 end if;
 return jsonb_build_object('order',rec.order_id,'amount',coalesce(rec.amount,price));
end $$;
revoke all on function public.dp_learn_store(text,uuid,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.dp_learn_store(text,uuid,text,text,text,integer) to service_role;

commit;

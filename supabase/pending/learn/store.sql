begin;
create table dp_learn.product(sku text primary key,trailer text);
create table dp_learn.included(sku text not null references dp_learn.product,course text primary key references dp_learn.course);
create table dp_learn.purchase(
 order_id text primary key, sku text not null references dp_learn.product,
 learner uuid not null references auth.users, payment text unique,
 created_at timestamptz not null default now(), paid_at timestamptz,
 check((paid_at is null)=(payment is null)));
create index purchase_owner on dp_learn.purchase(learner,sku,created_at desc);
alter table dp_learn.product enable row level security;
alter table dp_learn.included enable row level security;
alter table dp_learn.purchase enable row level security;
insert into dp_learn.product(sku) values('physics'),('biology');
insert into dp_learn.included values('physics','physics-review-common'),('physics','physics-review-nda'),('biology','biology-review');
create view dp_learn.effective_access as
 select learner,course,max(expires_at) expires_at from (
 select * from dp_learn.access
 union all select p.learner,i.course,p.paid_at+interval '4320 hours'
 from dp_learn.purchase p join dp_learn.included i using(sku) where p.paid_at is not null
 union all select a.id,i.course,'infinity'::timestamptz from public.profiles a
 cross join dp_learn.included i where a.role='admin'
 ) entitlements group by learner,course;
revoke all on all tables in schema dp_learn from public,anon,authenticated;
-- Preserve the existing pilot. Only change its two access checks.
do $migration$
declare f regprocedure:='public.dp_pilot(uuid,text,text,text,jsonb)'::regprocedure;
begin
 if (select md5(prosrc) from pg_proc where oid=f) <> '17dd8bbbbb6ec29be5d7e58128420209'
 then raise exception 'Review pilot changes first'; end if;
 execute replace(replace(pg_get_functiondef(f),'join access x','join dp_learn.effective_access x'),
 'from access where','from dp_learn.effective_access where');
end $migration$;
create function public.dp_learn_store(p_action text,p_user uuid default null,p_sku text default null,
 p_order text default null,p_payment text default null,p_amount integer default null)
returns jsonb language plpgsql security definer set search_path=pg_catalog,dp_learn as $$
declare rec purchase;
begin
 if p_action='capture' then
  select * into strict rec from purchase where order_id=p_order for update;
  if p_amount is distinct from 29900 or p_payment is null or p_payment !~ '^pay_[A-Za-z0-9]+$'
   or (p_user is not null and p_user<>rec.learner)
   or (rec.payment is not null and rec.payment<>p_payment) then raise insufficient_privilege; end if;
  update purchase set paid_at=now(),payment=p_payment where order_id=p_order and payment is null;
  return jsonb_build_object('sku',rec.sku);
 end if;
 if p_action='history' and p_user is not null then
  return coalesce((select jsonb_agg(jsonb_build_object('sku',sku,'paid',paid_at,'expires',paid_at+interval '4320 hours') order by paid_at desc)
   from purchase where learner=p_user and paid_at is not null),'[]'::jsonb);
 end if;
 if p_action='sample' then
  return (select jsonb_build_object('trailer',p.trailer,'lesson',a.assets[1]) from product p
   join included i using(sku) join curriculum c using(course) join activity a on a.module=c.module
   where p.sku=p_sku and a.kind='video' order by i.course,c.ordinal,a.ordinal limit 1);
 end if;
 if p_user is null or p_sku is null or p_sku not in ('physics','biology','chemistry') then raise insufficient_privilege;end if;
 perform pg_advisory_xact_lock(hashtextextended(p_user::text||p_sku,0));
 if p_action='owns_order' then
  return to_jsonb(exists(select from purchase where order_id=p_order and learner=p_user and sku=p_sku));
 end if;
 if p_action not in ('order','register') or p_action is null or exists(select from effective_access e join included i using(course)
 where e.learner=p_user and i.sku=p_sku and e.expires_at>now()) then raise insufficient_privilege;end if;
 select * into rec from purchase where learner=p_user and sku=p_sku and payment is null
 and created_at>now()-interval '30 minutes' order by created_at desc limit 1;
 if not found and p_action='register' then
  if p_order is null or p_order !~ '^order_[A-Za-z0-9]+$' or p_amount is distinct from 29900 then raise invalid_parameter_value;end if;
  insert into purchase(order_id,sku,learner) values(p_order,p_sku,p_user) returning * into rec;
 end if;
 return jsonb_build_object('order',rec.order_id,'amount',29900);
end $$;
revoke all on function public.dp_learn_store(text,uuid,text,text,text,integer) from public,anon,authenticated;
grant execute on function public.dp_learn_store(text,uuid,text,text,text,integer) to service_role;
commit;

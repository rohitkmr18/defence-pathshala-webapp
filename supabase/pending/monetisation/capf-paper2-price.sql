-- CAPF Paper II: 10 coins per completed answer evaluation. Apply only after
-- the approved wallet and evaluator foundations. Existing evaluation/ledger rows
-- remain unchanged. These RPCs are service-role only; learners never call them.
begin;
alter table public.capf_p2_evaluations add column if not exists request_id uuid;
create unique index if not exists capf_p2_evaluation_request_key
  on public.capf_p2_evaluations(user_id,request_id) where request_id is not null;

create function public.capf_p2_price_quote(p_user uuid) returns jsonb
language sql stable security definer set search_path='' as $$
select jsonb_build_object(
  'cost', case when dp_wallet.is_admin(p_user) then 0 else 10 end,
  'balance', coalesce((select w.purchased::bigint+w.promotional from dp_wallet.wallets w where w.user_id=p_user),0),
  'available', coalesce(dp_wallet.is_enabled(),false) or dp_wallet.is_admin(p_user)
);
$$;

create function public.capf_p2_reserve_paid_evaluation(
  p_user uuid, p_request uuid, p_year integer, p_question smallint, p_part text,
  p_mode text, p_rubric text, p_limit integer, p_day_start timestamptz
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  prior public.capf_p2_evaluations%rowtype;
  quote jsonb; new_id uuid; pending_count bigint;
begin
  if p_request is null then raise exception 'CAPF_P2_REQUEST_REQUIRED'; end if;
  perform pg_advisory_xact_lock(hashtextextended('capf_p2_eval:' || p_user::text,0));
  update public.capf_p2_evaluations set status='FAILED'
    where user_id=p_user and status='PENDING' and created_at < now()-interval '10 minutes';
  select * into prior from public.capf_p2_evaluations
    where user_id=p_user and request_id=p_request;
  if found then
    return jsonb_build_object('status',lower(prior.status),'id',prior.id,'evaluation',prior.result);
  end if;
  quote := public.capf_p2_price_quote(p_user);
  if not (quote->>'available')::boolean then return jsonb_build_object('status','unavailable'); end if;
  -- Do not waste provider calls on simultaneous requests without enough coins.
  -- Other wallet purchases may still alter the balance; completion rechecks it atomically.
  select count(*) into pending_count from public.capf_p2_evaluations
    where user_id=p_user and status='PENDING' and created_at>=now()-interval '10 minutes';
  if (quote->>'balance')::bigint < (quote->>'cost')::integer*(pending_count+1) then
    return jsonb_build_object('status','insufficient');
  end if;
  new_id := public.capf_p2_reserve_evaluation(p_user,p_year,p_question,p_part,p_mode,p_rubric,p_limit,p_day_start);
  update public.capf_p2_evaluations set request_id=p_request where id=new_id and user_id=p_user;
  return jsonb_build_object('status','reserved','id',new_id);
end $$;

-- Debit and save the completed result in ONE database transaction. If saving
-- cannot succeed, no ledger debit commits; a failed provider never reaches here.
create function public.capf_p2_complete_paid_evaluation(
  p_user uuid,p_id uuid,p_answer text,p_word_count integer,p_result jsonb,
  p_score numeric,p_model text,p_input_tokens integer,p_output_tokens integer
) returns jsonb language plpgsql security definer set search_path='' as $$
declare
  e public.capf_p2_evaluations%rowtype;
  w dp_wallet.wallets%rowtype;
  v_prom integer; v_cost integer := 10;
begin
  select * into e from public.capf_p2_evaluations where id=p_id and user_id=p_user for update;
  if not found then return jsonb_build_object('status','missing'); end if;
  if e.status='COMPLETED' then return jsonb_build_object('status','completed','evaluation',e.result); end if;
  if e.status<>'PENDING' or e.request_id is null then return jsonb_build_object('status','failed'); end if;
  if dp_wallet.is_admin(p_user) then v_cost:=0; end if;
  if v_cost>0 then
    if not coalesce(dp_wallet.is_enabled(),false) then
      update public.capf_p2_evaluations set status='FAILED' where id=p_id;
      return jsonb_build_object('status','unavailable');
    end if;
    select * into w from dp_wallet.wallets where user_id=p_user for update;
    if not found or w.purchased::bigint+w.promotional<v_cost then
      update public.capf_p2_evaluations set status='FAILED' where id=p_id;
      return jsonb_build_object('status','insufficient');
    end if;
    v_prom:=least(w.promotional,v_cost);
    update dp_wallet.wallets set promotional=promotional-v_prom,purchased=purchased-(v_cost-v_prom) where user_id=p_user;
    insert into dp_wallet.ledger(user_id,kind,reference,purchased,promotional)
      values(p_user,'purchase','capf-p2:'||p_id::text,-(v_cost-v_prom),-v_prom);
  end if;
  update public.capf_p2_evaluations set status='COMPLETED',answer_text=p_answer,
    word_count=p_word_count,result=p_result,total_score=p_score,model=p_model,
    input_tokens=p_input_tokens,output_tokens=p_output_tokens,completed_at=now()
    where id=p_id and user_id=p_user;
  return jsonb_build_object('status','completed','evaluation',p_result);
end $$;

revoke all on function public.capf_p2_price_quote(uuid) from public,anon,authenticated;
revoke all on function public.capf_p2_reserve_paid_evaluation(uuid,uuid,integer,smallint,text,text,text,integer,timestamptz) from public,anon,authenticated;
revoke all on function public.capf_p2_complete_paid_evaluation(uuid,uuid,text,integer,jsonb,numeric,text,integer,integer) from public,anon,authenticated;
grant execute on function public.capf_p2_price_quote(uuid) to service_role;
grant execute on function public.capf_p2_reserve_paid_evaluation(uuid,uuid,integer,smallint,text,text,text,integer,timestamptz) to service_role;
grant execute on function public.capf_p2_complete_paid_evaluation(uuid,uuid,text,integer,jsonb,numeric,text,integer,integer) to service_role;
commit;

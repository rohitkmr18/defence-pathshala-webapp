-- Apply after wallet.sql.
begin;

create function public.dp_wallet_mock_prices(p_engine text)
returns table(test_id uuid, coin_price integer)
language sql stable security definer set search_path='' as $$
  select p.test_id, p.coin_price
  from dp_wallet.products p
  where dp_wallet.is_enabled() and p.engine = p_engine and p.active and p.paid_from <= now()
$$;

create function public.dp_wallet_admin_reconcile(p_actor uuid, p_order text, p_payment text,
  p_amount integer, p_currency text, p_reason text) returns text
language plpgsql security definer set search_path='' as $$
declare v_result text;
begin
  if not dp_wallet.is_enabled() then return 'disabled'; end if;
  if not dp_wallet.is_admin(p_actor) then return 'forbidden'; end if;
  if p_reason is null or length(btrim(p_reason)) not between 3 and 500 then return 'invalid'; end if;

  -- Reuse the checkout/webhook operation and its order lock. Audit only a new manual credit.
  v_result := public.dp_wallet_credit_captured(p_order, p_payment, p_amount, p_currency);
  if v_result = 'credited' then
    insert into dp_wallet.admin_audit(actor, action, target_user, reference, reason, details)
      select p_actor, 'reconcile', o.user_id, o.provider_order_id, btrim(p_reason),
        jsonb_build_object('payment_id', o.provider_payment_id, 'amount_paise', o.amount_paise,
          'purchased', o.purchased, 'promotional', o.promotional)
      from dp_wallet.payment_orders o where o.provider_order_id = p_order;
  end if;
  return v_result;
end $$;

revoke all on function public.dp_wallet_mock_prices(text),
  public.dp_wallet_admin_reconcile(uuid, text, text, integer, text, text)
  from public, anon, authenticated, service_role;
grant execute on function public.dp_wallet_mock_prices(text),
  public.dp_wallet_admin_reconcile(uuid, text, text, integer, text, text) to service_role;

commit;

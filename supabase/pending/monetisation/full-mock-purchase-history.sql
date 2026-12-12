-- Read-only timestamp feed used by the signed-in Full Mocks hub.
-- Caller is the trusted server, which obtains p_user from the verified session.
begin;
create or replace function public.dp_wallet_full_purchase_history(p_user uuid)
returns table (test_id uuid, created_at timestamptz)
language sql stable security definer set search_path='' as $$
  select e.test_id, e.created_at
  from dp_wallet.entitlements e
  join dp_wallet.products p on p.engine=e.engine and p.test_id=e.test_id
  where dp_wallet.is_enabled() and e.user_id=p_user and e.source='purchase' and p.active
  order by e.created_at desc, e.test_id
$$;
revoke all on function public.dp_wallet_full_purchase_history(uuid) from public, anon, authenticated;
grant execute on function public.dp_wallet_full_purchase_history(uuid) to service_role;
commit;

import { walletIntentHref, type FullMockIntent } from "../mock/paid-mock-intent";
/** Thrown by session-start calls when a paid full mock is not yet owned (HTTP 402). */
export class WalletRequiredError extends Error {
  constructor(message: string, readonly wallet: string) { super(message); }
}

/** Only same-site wallet paths are ever followed; the server value is not trusted as a URL. */
export function walletPath(value: unknown): string | null {
  return typeof value === "string" && /^\/dashboard\/wallet(\?unlock=(mock|afcat):[0-9a-f-]{36})?$/i.test(value) ? value : null;
}

export function throwIfWalletRequired(status: number, data: { error?: string; wallet?: unknown }): void {
  const path = status === 402 ? walletPath(data.wallet) : null;
  if (path) throw new WalletRequiredError(data.error || "Unlock this mock with coins to start", path);
}
import { useEffect, useState } from "react";

export type WalletProduct = { engine: "mock" | "afcat"; test_id: string; title: string; coin_price: number; access: string };
export type WalletSnapshot = {
  balance: { purchased: number; promotional: number };
  plans: { code: string; amount_paise: number; purchased: number; promotional: number }[];
  ledger: { id: number; kind: string; purchased: number; promotional: number; created_at: string }[];
  products: WalletProduct[];
  signup_claimed: boolean;
  welcome_claim_available?: boolean;
  signup_bonus_coins?: 30 | 50;
  checkout: boolean;
};

export const hasMockAccess = (access?: string) => access === "owned" || access === "grandfathered" || access === "admin";

type WalletReadScope = "summary" | "owned" | {product:{engine:"mock"|"afcat";id:string}};
export async function readWalletSnapshot(signal?: AbortSignal, scope?:WalletReadScope): Promise<WalletSnapshot> {
  const query=typeof scope==="string"?"?scope="+scope:scope?`?product=${encodeURIComponent(scope.product.engine+":"+scope.product.id)}`:"";
  const response = await fetch("/api/wallet/state"+query, { cache: "no-store", signal });
  if (response.status === 404) throw Error("closed");
  if (!response.ok) throw Error("unavailable");
  return response.json();
}

const WALLET_CHANGED = "dp:wallet-changed";

export function notifyWalletChanged() {
  window.dispatchEvent(new Event(WALLET_CHANGED));
}

export function useWalletSnapshot(enabled: boolean, userKey?: string, scope?:WalletReadScope) {
  const scoped=typeof scope==="string"?scope:scope?.product;
  const productEngine=typeof scoped==="object"?scoped.engine:undefined;
  const productId=typeof scoped==="object"?scoped.id:undefined;
  const readScope=typeof scoped==="string"?scoped:undefined;
  const [snapshot, setSnapshot] = useState<{ userKey?: string; value: WalletSnapshot | null }>();
  useEffect(() => {
    if (!enabled) return;
    let controller: AbortController | undefined;
    function refresh() {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      readWalletSnapshot(current.signal,readScope??(productEngine&&productId?{product:{engine:productEngine,id:productId}}:undefined))
        .then((value) => { if (!current.signal.aborted) setSnapshot({ userKey, value }); })
        .catch(() => { if (!current.signal.aborted) setSnapshot({ userKey, value: null }); });
    }
    refresh();
    window.addEventListener(WALLET_CHANGED, refresh);
    return () => { controller?.abort(); window.removeEventListener(WALLET_CHANGED, refresh); };
  }, [enabled, userKey, readScope, productEngine, productId]);
  return enabled && snapshot?.userKey === userKey ? snapshot?.value : undefined;
}


export type MockStartResult<T> =
  | { kind: "started"; value: T }
  | { kind: "cancelled" }
  | { kind: "recharge"; href: string };

/**
 * A locked attempt is not an insufficient balance. Ask before spending from
 * the learner's wallet and use the server-side, idempotent unlock action.
 * Retry session creation once after an explicit successful unlock.
 */
export async function startWithWallet<T>(
  start: () => Promise<T>,
  selection: Pick<WalletProduct, "engine" | "test_id" | "title"> & { paper?: FullMockIntent["paper"] },
  confirmSpend: (message: string) => boolean = (message) => window.confirm(message),
): Promise<MockStartResult<T>> {
  let locked: WalletRequiredError;
  try {
    return { kind: "started", value: await start() };
  } catch (error) {
    if (!(error instanceof WalletRequiredError)) throw error;
    locked = error;
  }
  const { engine, test_id: testId, title } = selection;
  const focusHref = `/dashboard/wallet?unlock=${engine}:${testId}`;
  if (locked.wallet !== focusHref) throw new Error("This mock’s access could not be checked. Try again.");

  const snapshot = await readWalletSnapshot(AbortSignal.timeout(15000),{product:{engine,id:testId}});
  const product = snapshot.products.find((item) => item.engine === engine && item.test_id === testId);
  const recharge = { kind: "recharge", href: selection.paper ? walletIntentHref({kind:"full",paper:selection.paper,testId}, "recharge") : `${focusHref}#recharge-h` } as const;
  if (!product) throw new Error("This mock is no longer available to unlock. Refresh and try again.");
  if (hasMockAccess(product.access)) return { kind: "started", value: await start() };
  if (product.access !== "locked" || !Number.isSafeInteger(product.coin_price) || product.coin_price <= 0) {
    throw new Error("This mock’s price could not be confirmed. Try again shortly.");
  }
  if (snapshot.balance.purchased + snapshot.balance.promotional < product.coin_price) return recharge;
  if (!confirmSpend(`Use ${product.coin_price} coins to unlock “${title}” and start the mock? Retakes won’t cost more coins.`)) return { kind: "cancelled" };

  const response = await fetch("/api/wallet/unlock", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ engine, testId }),
    signal: AbortSignal.timeout(15000),
  });
  const data = await response.json().catch(() => ({}));
  if (response.status === 409 && data.result === "insufficient") return recharge;
  if (!response.ok || !["purchased", "owned", "grandfathered", "admin"].includes(data.result)) {
    throw new Error("The mock could not be unlocked. Check your balance or try again.");
  }
  notifyWalletChanged();
  try {
    return { kind: "started", value: await start() };
  } catch {
    throw new Error("Your mock is unlocked, but the attempt couldn’t open. Try Start again; you won’t be charged twice.");
  }
}

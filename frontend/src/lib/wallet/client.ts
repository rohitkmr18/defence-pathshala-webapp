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
  checkout: boolean;
};

export const hasMockAccess = (access?: string) => access === "owned" || access === "grandfathered" || access === "admin";

export async function readWalletSnapshot(signal?: AbortSignal): Promise<WalletSnapshot> {
  const response = await fetch("/api/wallet/state", { cache: "no-store", signal });
  if (response.status === 404) throw Error("closed");
  if (!response.ok) throw Error("unavailable");
  return response.json();
}

const WALLET_CHANGED = "dp:wallet-changed";

export function notifyWalletChanged() {
  window.dispatchEvent(new Event(WALLET_CHANGED));
}

export function useWalletSnapshot(enabled: boolean, userKey?: string) {
  const [snapshot, setSnapshot] = useState<{ userKey?: string; value: WalletSnapshot | null }>();
  useEffect(() => {
    if (!enabled) return;
    let controller: AbortController | undefined;
    function refresh() {
      controller?.abort();
      const current = new AbortController();
      controller = current;
      readWalletSnapshot(current.signal)
        .then((value) => { if (!current.signal.aborted) setSnapshot({ userKey, value }); })
        .catch(() => { if (!current.signal.aborted) setSnapshot({ userKey, value: null }); });
    }
    refresh();
    window.addEventListener(WALLET_CHANGED, refresh);
    return () => { controller?.abort(); window.removeEventListener(WALLET_CHANGED, refresh); };
  }, [enabled, userKey]);
  return enabled && snapshot?.userKey === userKey ? snapshot?.value : undefined;
}


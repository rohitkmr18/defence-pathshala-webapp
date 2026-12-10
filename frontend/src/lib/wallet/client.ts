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

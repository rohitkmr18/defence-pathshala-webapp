type Env = NodeJS.ProcessEnv;

/** This draft cannot be enabled by setting a wallet flag on a hosted app. */
export function loopbackOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" || !["127.0.0.1", "[::1]"].includes(u.hostname) ||
      !u.port || u.username || u.password || u.pathname !== "/" || u.search || u.hash) return null;
    return u.origin;
  } catch { return null; }
}

export function localWalletEnabled(env: Env = process.env): boolean {
  return env.DP_WALLET_LOCAL_REVIEW === "true" && env.NODE_ENV === "development" &&
    !env.VERCEL && !env.VERCEL_ENV && Boolean(loopbackOrigin(env.NEXT_PUBLIC_SUPABASE_URL) &&
    loopbackOrigin(env.DP_WALLET_APP_ORIGIN)) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(env.DP_WALLET_CDS_GK_TEST_ID || "");
}

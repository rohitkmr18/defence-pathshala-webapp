import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { walletEnabled } from "@/lib/wallet/config";
import { walletUser } from "@/lib/wallet/server";
import { Suspense } from "react";
import WalletHistory from "./wallet-history";
import WalletClient from "./wallet-client";
import { authUrl, welcomeCoinsWalletHref } from "@/lib/auth-redirect";
import { parsePaidMockIntent, walletIntentHref } from "@/lib/mock/paid-mock-intent";

export const metadata: Metadata = { title: "Wallet – Defence Pathshala", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function WalletPage({ searchParams }: { searchParams: Promise<{ intent?: string; step?: string; from?: string }> }) {
  if (!walletEnabled()) notFound();
  const user = await walletUser();
  if (!user) {
    const { intent: raw, step, from } = await searchParams;
    const intent = parsePaidMockIntent(raw);
    const target = intent ? walletIntentHref(intent, step === "claim" || step === "recharge" ? step : undefined)
      : from === "cds-gk-25" ? "/dashboard/wallet?from=cds-gk-25"
      : from === "sectional-mocks" || from === "full-mocks" ? welcomeCoinsWalletHref(from)
      : "/dashboard/wallet";
    redirect(authUrl("/auth/login", target));
  }
  return <WalletClient attemptHistory={<Suspense fallback={<p className="text-sm text-slate-600">Loading mock attempts…</p>}><WalletHistory ownerId={user.id} /></Suspense>} />;
}

import Link from "@/components/common/AppLink";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Coins, LockKeyhole, Mail } from "lucide-react";
import EmailOtpForm from "@/components/auth/EmailOtpForm";
import DPLogo from "@/components/common/DPLogo";
import { authUrl, welcomeCoinMocksHref, welcomeCoinsWalletHref } from "@/lib/auth-redirect";
import { FULL_MOCK_COINS } from "@/lib/mock/paid-mock-intent";
import { isWalletProjectAllowed } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";

export const dynamic = "force-dynamic";

export default async function WelcomeCoinsPage({ searchParams }: { searchParams: Promise<{ from?: string; intent?: string }> }) {
  const { from, intent } = await searchParams;
  const mocksHref = welcomeCoinMocksHref(from, intent) ?? "/mock-tests";
  if (!isWalletProjectAllowed()) redirect(authUrl("/auth/login", welcomeCoinsWalletHref(from, intent)));
  const value = await walletRPC<unknown>("dp_wallet_get_signup_bonus", {}).catch(() => null);
  const amount = value === 30 || value === 50 ? value : null;

  return (
    <main className="min-h-screen bg-[#f6f5f0] px-4 py-5 text-ink sm:px-8 sm:py-10">
      <div className="mx-auto max-w-[34rem]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1 sm:mb-5">
          <Link href={mocksHref} className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
            <DPLogo className="h-8 w-auto" /> Defence Pathshala
          </Link>
          <Link href={mocksHref} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1.5 text-xs font-bold text-slate-700 hover:text-ink focus-visible:outline-2 focus-visible:outline-blue-700">
            <ArrowLeft aria-hidden className="size-4 shrink-0" /> Back to mocks
          </Link>
        </div>
        <section aria-labelledby="welcome-coins-title" className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_22px_55px_-30px_#101b2b66]">
          <div className="relative isolate overflow-hidden bg-ink p-5 text-white sm:px-8 sm:py-7">
            <div aria-hidden className="dp-blueprint dp-fade-mask pointer-events-none absolute inset-0 -z-10" />
            <div aria-hidden className="pointer-events-none absolute -right-20 -top-32 -z-10 size-80 rounded-full bg-amber-500/20 blur-3xl" />
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-brass-soft">Defence Pathshala · Welcome bonus</p>
                <h1 id="welcome-coins-title" className="mt-2 text-[1.75rem] font-black leading-tight tracking-tight sm:text-4xl">
                  {amount ? <>Claim <span className="text-brass-soft">{amount} welcome coins</span></> : "Claim your welcome coins"}
                </h1>
              </div>
              <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-xl border border-brass-soft/50 bg-brass-soft text-ink shadow-lg sm:size-12"><Coins className="size-5 sm:size-6" /></span>
            </div>
            <p className="dp-description mt-3 max-w-md text-sm leading-relaxed text-slate-200">Sign in with your email, then claim your one-time bonus in Wallet and put it toward mock practice.</p>
            <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-xs font-semibold text-slate-100">
              <LockKeyhole aria-hidden className="size-3.5 text-brass-soft" /> No payment needed to claim
            </p>
          </div>
          <div className="p-5 sm:p-8">
            <div className="mb-4 flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-950"><Mail aria-hidden className="size-4" /></span>
              <div className="min-w-0">
                <h2 className="text-lg font-black leading-tight tracking-tight sm:text-xl">Sign in with email</h2>
                <p className="mt-1 text-sm text-slate-600">One verification code. No password.</p>
              </div>
            </div>
            <Suspense fallback={<p role="status" className="text-sm text-slate-600">Loading sign-in…</p>}>
              <EmailOtpForm variant="welcome-coins" />
            </Suspense>
          </div>
        </section>
        <section aria-labelledby="how-coins-work" className="mt-5 rounded-2xl border border-slate-200/80 bg-white/60 px-5 py-4 sm:px-6">
          <h2 id="how-coins-work" className="text-sm font-bold text-ink">How coins work</h2>
          <p className="dp-description mt-1.5 text-sm leading-relaxed text-slate-700">Coins are credits in your Defence Pathshala Wallet. Use them to unlock paid mocks and sectional tests. A full mock costs {FULL_MOCK_COINS} coins; sectional tests cost 10 coins for 25 questions or 15 coins for 50.</p>
          <p className="dp-description mt-2 text-sm leading-relaxed text-slate-600">Unused coins don’t expire. If you need more, you can find recharge options in Wallet after signing in.</p>
        </section>
        <p className="dp-description mt-4 text-center text-xs leading-relaxed text-slate-600">One bonus per eligible account. Already claimed yours? Sign in to see your wallet.</p>
      </div>
    </main>
  );
}

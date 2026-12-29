import { Suspense } from "react";
import Link from "@/components/common/AppLink";
import { ArrowLeft, Coins, Mail } from "lucide-react";
import DPLogo from "@/components/common/DPLogo";
import EmailOtpForm from "@/components/auth/EmailOtpForm";
import { authPresentation } from "@/lib/auth-presentation";
import { isWalletProjectAllowed, walletWelcomeClaimEnabled } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";

export type SignInSearch = Promise<{ next?: string | string[] }>;

export default async function LearnerSignIn({ searchParams, mode }: { searchParams: SignInSearch; mode: "login" | "signup" }) {
  const { next } = await searchParams;
  const context = authPresentation(typeof next === "string" ? next : undefined);
  const value = context.bonus && isWalletProjectAllowed() && walletWelcomeClaimEnabled()
    ? await walletRPC<unknown>("dp_wallet_get_signup_bonus", {}).catch(() => null)
    : null;
  const coins = value === 30 || value === 50 ? value : null;

  return (
    <main className="min-h-screen bg-[#f6f5f0] px-4 py-5 text-ink sm:px-8 sm:py-10">
      <div className="mx-auto max-w-[34rem]">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 px-1">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-700">
            <DPLogo className="h-8 w-auto" /> Defence Pathshala
          </Link>
          <Link href={context.back} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1.5 text-xs font-bold text-slate-700 hover:text-ink focus-visible:outline-2 focus-visible:outline-blue-700">
            <ArrowLeft aria-hidden className="size-4 shrink-0" /> {context.backLabel}
          </Link>
        </div>
        <section aria-labelledby="sign-in-title" className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white shadow-[0_22px_55px_-30px_#101b2b66]">
          <header className="relative isolate overflow-hidden bg-ink p-5 text-white sm:px-8 sm:py-7">
            <div aria-hidden className="dp-blueprint dp-fade-mask pointer-events-none absolute inset-0 -z-10" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[.18em] text-brass-soft">{context.eyebrow}</p>
            <h1 id="sign-in-title" className="mt-2 text-[1.65rem] font-black leading-tight tracking-tight sm:text-4xl">{context.title}</h1>
            {context.selection && <p className="mt-2 text-xs font-bold text-brass-soft">{context.selection}</p>}
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200">{context.body}</p>
          </header>
          <div className="space-y-4 p-5 sm:p-8">
            <div className="flex items-start gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-slate-100 text-ink"><Mail aria-hidden className="size-4" /></span>
              <div>
                <h2 className="text-lg font-black leading-tight tracking-tight">{mode === "signup" ? "Create your account with email" : "Sign in with email"}</h2>
                <p className="mt-1 text-sm text-slate-600">One verification code. No password.</p>
              </div>
            </div>
            <Suspense fallback={<p role="status" className="text-sm text-slate-600">Loading sign-in…</p>}>
              <EmailOtpForm mode={mode} variant="learner-card" />
            </Suspense>
            {context.bonus && <Suspense fallback={null}><WelcomeBonus kind={context.bonus} /></Suspense>}
          </div>
        </section>
      </div>
    </main>
  );
}

async function WelcomeBonus({ kind }: { kind: "full" | "sectional" | "wallet" }) {
  const value = isWalletProjectAllowed() && walletWelcomeClaimEnabled()
    ? await walletRPC<unknown>("dp_wallet_get_signup_bonus", {}).catch(() => null)
    : null;
  const coins = value === 30 || value === 50 ? value : null;
  if (coins === null) return null;
  return (
    <aside aria-label="Welcome bonus" className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-950">
      <Coins aria-hidden className="mt-0.5 size-5 shrink-0" />
      <div>
        <p className="text-sm font-black">Claim {coins} welcome coins if eligible</p>
        <p className="mt-1 text-xs leading-relaxed">
          Claim once in Wallet after signing in. {kind === "full" ? "Use them for sectional practice or put them toward a full mock." : "Use them toward mock practice."}
        </p>
      </div>
    </aside>
  );
}

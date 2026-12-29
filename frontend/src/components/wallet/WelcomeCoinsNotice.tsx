"use client";

import Link from "@/components/common/AppLink";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { WELCOME_NOTICE_KEY, welcomeNoticeAllowedOn, welcomeNoticeText } from "@/lib/wallet/welcome-notice";

/** One-time note after setup that the welcome coins are already in the wallet, with the way to a first full mock. */
export default function WelcomeCoinsNotice() {
  const pathname = usePathname();
  const [coins, setCoins] = useState<number | null>(null);

  useEffect(() => {
    if (!welcomeNoticeAllowedOn(pathname)) return;
    let stored: string | null = null;
    try { stored = window.sessionStorage.getItem(WELCOME_NOTICE_KEY); } catch { return; }
    if (stored === null) return;
    const value = Number(stored);
    // A short delay lets the destination page settle first, as the what's-new notice does.
    // The note is cleared only when it shows, so a quick redirect doesn't lose it.
    const timer = window.setTimeout(() => {
      try { window.sessionStorage.removeItem(WELCOME_NOTICE_KEY); } catch { /* Shown once either way. */ }
      setCoins(Number.isSafeInteger(value) && value >= 0 ? value : 0);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  if (coins === null) return null;
  const { title, detail } = welcomeNoticeText(coins);
  return (
    <div role="status" aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-md rounded-2xl border border-brass/40 bg-ink p-4 text-white shadow-xl sm:bottom-5">
      <button type="button" onClick={() => setCoins(null)} aria-label="Close"
        className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white">
        <X className="h-4 w-4" aria-hidden />
      </button>
      <p className="pr-8 text-sm font-bold">{title}</p>
      <p className="mt-1 text-sm text-slate-300">{detail}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link href="/mock-tests" onClick={() => { trackLearningEvent("welcome_notice_mock_click", {}); setCoins(null); }}
          className="inline-flex min-h-11 items-center rounded-xl bg-brass-soft px-4 text-sm font-bold text-ink hover:bg-brass">
          Take a full mock
        </Link>
        <Link href="/dashboard/wallet" onClick={() => setCoins(null)}
          className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-slate-200 underline underline-offset-4 hover:text-white">
          See wallet
        </Link>
      </div>
    </div>
  );
}

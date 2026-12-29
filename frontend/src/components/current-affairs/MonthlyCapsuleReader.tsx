"use client";

import Link from "@/components/common/AppLink";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Coins, Lock } from "lucide-react";
import EbookPageReader from "@/components/library/EbookPageReader";
import { authUrl } from "@/lib/auth-redirect";
import { capsuleHotspots, type MonthlyCapsule } from "@/lib/monthly-capsules";
import { notifyWalletChanged } from "@/lib/wallet/client";
import { trackLearningEvent } from "@/lib/learning-events";

type AccessState = "signed_out" | "locked" | "unlocked" | "unavailable";
type Access = { state: AccessState; balance?: number };

const UNLOCK_ANCHOR = "capsule-unlock";
async function readAccess(edition: string): Promise<Access> {
  try {
    const response = await fetch(`/api/monthly-capsule/${edition}/state`, { cache: "no-store" });
    const data = await response.json();
    return { state: (["signed_out", "locked", "unlocked"] as const).includes(data.state) ? data.state : "unavailable", balance: data.balance };
  } catch {
    return { state: "unavailable" };
  }
}

const gatedSrc = (edition: string, page: number) => `/api/monthly-capsule/${edition}/pages/page-${String(page).padStart(2, "0")}.webp`;

/**
 * Online-only reader for a monthly capsule. Pages are images; there is no download control and the source PDF
 * is never sent to the browser. A coin-gated capsule shows its free pages to everyone; the rest are streamed
 * by an entitlement-checked route once the learner has unlocked it. Shares its reader with the Free Library.
 */
export default function MonthlyCapsuleReader({ capsule }: { capsule: MonthlyCapsule }) {
  const unlock = capsule.unlock;
  const [access, setAccess] = useState<Access | null>(unlock ? null : { state: "unlocked" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const edition = capsule.edition;
  const refresh = useCallback(() => (unlock ? readAccess(edition).then(setAccess) : Promise.resolve()), [edition, unlock]);

  useEffect(() => {
    if (!unlock) return;
    let cancelled = false;
    readAccess(edition).then((value) => { if (!cancelled) setAccess(value); });
    return () => { cancelled = true; };
  }, [edition, unlock]);

  const open = !unlock || access?.state === "unlocked";
  const pages = useMemo(() => {
    const count = open || !unlock ? capsule.pageCount : unlock.freePages;
    return Array.from({ length: count }, (_, i) => i + 1);
  }, [capsule.pageCount, open, unlock]);
  const hotspots = useMemo(() => capsuleHotspots(capsule).filter((h) => open || h.page <= (unlock?.freePages ?? Infinity)), [capsule, open, unlock]);

  async function unlockNow() {
    if (!unlock || busy) return;
    if (!window.confirm(`Use ${unlock.coins} coins to unlock the ${capsule.label} capsule? You keep access for good and it won't cost more coins.`)) return;
    setBusy(true); setMessage(null);
    try {
      const response = await fetch(`/api/monthly-capsule/${capsule.edition}/unlock`, { method: "POST" });
      if (response.ok) {
        trackLearningEvent("monthly_capsule_unlock", { edition: capsule.edition, coins: unlock.coins });
        notifyWalletChanged();
        await refresh();
      } else if (response.status === 409) {
        setMessage(`You need ${unlock.coins} coins. Add coins and try again.`);
        await refresh();
      } else {
        setMessage("Could not unlock right now. Your coins were not used. Try again shortly.");
      }
    } catch {
      setMessage("Could not unlock right now. Your coins were not used. Try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  const panel = unlock && !open ? (
    <UnlockPanel
      label={capsule.label}
      coins={unlock.coins}
      freePages={unlock.freePages}
      pageCount={capsule.pageCount}
      access={access}
      busy={busy}
      message={message}
      onUnlock={unlockNow}
      signInHref={authUrl("/auth/login", `/current-affairs/monthly/${capsule.edition}`)}
    />
  ) : null;

  return (
    <EbookPageReader
      title={capsule.title}
      srcBase={`/monthly-capsule/${capsule.edition}`}
      pageSrc={unlock ? (page) => (page <= unlock.freePages ? `/monthly-capsule/${capsule.edition}/page-${String(page).padStart(2, "0")}.webp` : gatedSrc(capsule.edition, page)) : undefined}
      pages={pages}
      totalPages={capsule.pageCount}
      pageWidth={capsule.pageWidth}
      pageHeight={capsule.pageHeight}
      sections={capsule.sections}
      hotspots={hotspots}
      eventPrefix="monthly_capsule"
      eventKey="edition"
      eventId={capsule.edition}
      contentsLabel="Capsule contents"
      footer={panel}
      overflowAnchor={panel ? UNLOCK_ANCHOR : undefined}
    />
  );
}

function UnlockPanel({ label, coins, freePages, pageCount, access, busy, message, onUnlock, signInHref }: {
  label: string; coins: number; freePages: number; pageCount: number; access: Access | null; busy: boolean;
  message: string | null; onUnlock: () => void; signInHref: string;
}) {
  const state = access?.state;
  const balance = access?.balance ?? 0;
  const enough = balance >= coins;
  const button = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold transition";
  return (
    <section id={UNLOCK_ANCHOR} aria-labelledby="capsule-unlock-title" className="mx-auto mt-4 max-w-3xl scroll-mt-24 rounded-3xl bg-slate-950 p-6 text-center text-white shadow-sm sm:p-8">
      <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/20 text-blue-300 ring-1 ring-blue-400/30">
        <Lock className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 id="capsule-unlock-title" className="mt-4 text-xl font-black tracking-tight">Unlock the full {label} capsule</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-300">
        You have read the first {freePages} pages free. Unlock all {pageCount} pages, every subject section, the MCQs and the answer key with traps, once, for {coins} coins.
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {state === "signed_out" && (
          <Link href={signInHref} className={`${button} bg-blue-600 text-white hover:bg-blue-500`}>Sign in to unlock · {coins} coins</Link>
        )}
        {state === "locked" && enough && (
          <button type="button" onClick={onUnlock} disabled={busy} className={`${button} bg-blue-600 text-white hover:bg-blue-500 disabled:opacity-60`}>
            <Coins className="h-4 w-4" aria-hidden="true" /> {busy ? "Unlocking…" : `Unlock with ${coins} coins`}
          </button>
        )}
        {state === "locked" && !enough && (
          <Link href="/dashboard/wallet" className={`${button} bg-amber-400 text-slate-950 hover:bg-amber-300`}>
            <Coins className="h-4 w-4" aria-hidden="true" /> Add coins ({balance} of {coins})
          </Link>
        )}
        {state === "unavailable" && <p className="text-sm font-semibold text-amber-300">Unlocking the full capsule opens soon.</p>}
        {!state && <p className="text-sm text-slate-400" aria-live="polite">Checking your access…</p>}
      </div>
      {state === "signed_out" && <p className="mt-3 text-xs text-slate-400">New learners get welcome coins after signing up.</p>}
      {message && <p role="status" className="mt-3 text-sm font-semibold text-amber-300">{message}</p>}
    </section>
  );
}

"use client";

import Link from "@/components/common/AppLink";
import { ArrowRight, Coins } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { recordSectionalRecommendationClick, recordSectionalRecommendationEligible, recordSectionalRecommendationShown } from "@/lib/mock/sectional-recommendation-events";
import { availableSectional, fullPaperForSectional, sectionalCandidates } from "@/lib/mock/contextual-practice";
import { mockIntentHref, sectionalCoinCost } from "@/lib/mock/paid-mock-intent";
import { isUuid } from "@/lib/wallet/validate";

const offerClass = "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/55 p-4 text-ink";
const linkClass = "inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-3.5 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-800";

export function ContextualSectionalOffer({ exam, subject, topic, resultId, compact = false }: { exam: string; subject: string; topic: string; resultId?: string; compact?: boolean }) {
  const key = JSON.stringify([exam, subject, topic]);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [offer, setOffer] = useState<{ key: string; option: ReturnType<typeof availableSectional>; guest: boolean } | null>(null);
  useEffect(() => {
    const candidates = sectionalCandidates(exam, subject, topic);
    if (!candidates.length) return;
    if (resultId) recordSectionalRecommendationEligible(candidates[0], resultId);
    const controller = new AbortController();
    fetch("/api/sectionals", { cache: "no-store", signal: controller.signal }).then(async response => {
      if (!response.ok && response.status !== 401) return;
      const guest = response.status === 401;
      const data = await response.json();
      if (!controller.signal.aborted) setOffer({ key, option: availableSectional(candidates, data, guest), guest });
    }).catch(() => { /* No verified inventory, no recommendation. */ });
    return () => controller.abort();
  }, [exam, key, subject, topic, resultId]);
  const next = offer && offer.key === key ? offer.option : null;
  useEffect(() => {
    const element = linkRef.current;
    if (!resultId || !next || !element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      if (document.visibilityState === "visible" && entries.some(entry => entry.isIntersecting && entry.intersectionRatio >= 0.5)) {
        recordSectionalRecommendationShown(next, resultId);
        observer.disconnect();
      }
    }, { threshold: 0.5 });
    const refreshVisibility = () => { if (document.visibilityState === "visible") { observer.unobserve(element); observer.observe(element); } };
    observer.observe(element);
    document.addEventListener("visibilitychange", refreshVisibility);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", refreshVisibility); };
  }, [next, resultId]);
  if (!next) return null;
  const href = mockIntentHref(next);
  if (!href) return null;
  const label = next.topic || next.subject;
  return <section aria-label="Targeted sectional recommendation" className={compact ? "mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-200 bg-white p-3 text-ink" : offerClass}>
    <div className="min-w-0">
      <h3 className="text-sm font-black">Practise {label} next</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-700">{offer?.guest
        ? "A 25-question timed set. Sign in to check what’s fresh for you. No coins are spent from this result page."
        : "A 25-question timed set with a debrief. You confirm the set before spending any coins."}</p>
    </div>
    <Link ref={linkRef} prefetch={false} href={href} className={linkClass}
      onClick={event => {
        if (resultId && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
          recordSectionalRecommendationClick(next, resultId);
        }
      }}>
      <Coins className="size-4 shrink-0" aria-hidden /> Check 25-question set · {sectionalCoinCost(next.count)} coins <ArrowRight className="size-4 shrink-0" aria-hidden />
    </Link>
  </section>;
}

export function ContextualFullOffer({ exam, subject }: { exam: string; subject: string }) {
  const key = JSON.stringify([exam, subject]);
  const context = fullPaperForSectional(exam, subject);
  const [offer, setOffer] = useState<{ key: string; testId: string; price: number } | null>(null);
  useEffect(() => {
    if (!fullPaperForSectional(exam, subject)) return;
    const controller = new AbortController();
    const query = new URLSearchParams({ exam, subject });
    fetch(`/api/mock/contextual-full?${query}`, { cache: "no-store", signal: controller.signal }).then(async response => {
      if (!response.ok) return;
      const data = await response.json();
      if (!controller.signal.aborted && Number.isSafeInteger(data.offer?.price) && data.offer.price > 0 && isUuid(data.offer?.testId)) {
        setOffer({ key, testId: data.offer.testId, price: data.offer.price });
      }
    }).catch(() => { /* No verified published offer. */ });
    return () => controller.abort();
  }, [exam, key, subject]);
  if (!context || offer?.key !== key) return null;
  const href = mockIntentHref({ kind: "full", paper: context.paper, testId: offer.testId });
  if (!href) return null;
  return <section aria-label="Recommended full mock" className={offerClass}>
    <div className="min-w-0">
      <h3 className="text-sm font-black">Try a {context.label} next</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-700">Take a complete timed paper with the same exam pattern and see how you manage the whole test.</p>
    </div>
    <Link prefetch={false} href={href} className={linkClass}>
      <Coins className="size-4 shrink-0" aria-hidden /> View full mock · {offer.price} coins <ArrowRight className="size-4 shrink-0" aria-hidden />
    </Link>
  </section>;
}

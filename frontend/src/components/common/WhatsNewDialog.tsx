"use client";

import Link from "@/components/common/AppLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";

/** Bump the id for each announcement so everyone sees the next one once. */
const ANNOUNCEMENT_ID = "learn-pcb-capf-p2-release-v1";
const STORAGE_KEY = `dp_whatsnew:${ANNOUNCEMENT_ID}`;
const TARGET = "/current-affairs/monthly/2026-11";
const RELEASE_ITEMS = [
  { art: "/whats-new/courses.svg", title: "Science courses", detail: "Physics, Chemistry and Biology · ₹199 each · first lesson free", cta: "Try a free lesson", href: "/learn/courses", tone: "bg-blue-100 text-blue-700" },
  { art: "/whats-new/evaluation.svg", title: "CAPF Paper II Evaluation", detail: "Feedback on typed or handwritten answers · 10 coins per evaluation", cta: "Try evaluation", href: "/dashboard/capf-paper-2?tab=evaluate", tone: "bg-violet-100 text-violet-700" },
  { art: "/whats-new/november.svg", title: "November Current Affairs", detail: "Monthly capsule with 40 practice MCQs", cta: "Read capsule", href: TARGET, tone: "bg-amber-100 text-amber-800" },
] as const;

// Only calm browsing pages. Never cover the homepage, which opens on a question to answer. Never interrupt a mock, a practice session, sign-in or an admin screen.
const showOn = (path: string) =>
  path === "/dashboard" || path === "/library" ||
  (path === "/current-affairs" || path.startsWith("/current-affairs/")) && !path.startsWith(TARGET);

/** One-time "what's new" notice for guests and signed-in learners. Dismissal is remembered in this browser. */
export default function WhatsNewDialog() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const eligible = showOn(pathname);

  useEffect(() => {
    if (!showOn(pathname)) return;
    // Automated browsers (e2e, crawlers that set the flag) never get a modal over the page under test.
    if (typeof navigator !== "undefined" && navigator.webdriver) return;
    let seen = false;
    try { seen = localStorage.getItem(STORAGE_KEY) !== null; } catch { /* private mode: show once per visit */ }
    if (seen) return;
    const timer = window.setTimeout(() => {
      setVisible(true);
      trackLearningEvent("whats_new_view", { id: ANNOUNCEMENT_ID }, ANNOUNCEMENT_ID);
    }, 160);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const dismiss = useCallback((action: "close" | "open") => {
    try { localStorage.setItem(STORAGE_KEY, new Date().toISOString()); } catch { /* ignore */ }
    trackLearningEvent("whats_new_dismiss", { id: ANNOUNCEMENT_ID, action });
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible || !eligible) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        dismiss("close");
      }
      if (e.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const controls = panel.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]");
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (!first || !last) return;
      const atEdge = document.activeElement === (e.shiftKey ? first : last);
      if (atEdge || !panel.contains(document.activeElement)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (previous?.isConnected) previous.focus();
    };
  }, [visible, eligible, dismiss]);

  if (!visible || !eligible) return null;
  return (
    <div className="dp-release-backdrop fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center" onClick={() => dismiss("close")}>
      <div ref={panelRef} role="dialog" aria-modal="true" aria-labelledby="whats-new-title" onClick={(e) => e.stopPropagation()}
        className="dp-release-panel relative w-full max-h-[calc(100dvh-2rem)] max-w-md overflow-y-auto rounded-3xl bg-white shadow-2xl">
        <div className="bg-slate-950 px-6 pb-5 pt-6 text-white">
          <button ref={closeRef} type="button" onClick={() => dismiss("close")} aria-label="Close"
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> What&apos;s new
          </p>
          <h2 id="whats-new-title" className="mt-2 pr-8 text-xl font-black tracking-tight">What&apos;s new on Defence Pathshala</h2>
        </div>
        <div className="px-6 py-5">
          <ol className="space-y-2.5">
            {RELEASE_ITEMS.map((item, index) => (
              <li key={item.href} style={{ animationDelay: `${180 + 115 * index}ms` }} className="dp-release-card relative isolate overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-2 right-2 w-28 bg-contain bg-right bg-no-repeat opacity-[.17]" style={{ maskImage: "linear-gradient(to right, transparent, black 38%)", backgroundImage: `url("${item.art}")` }} />
                <Link href={item.href} onClick={() => dismiss("open")}
                  className="relative flex min-h-16 items-start gap-3 rounded-xl px-3 py-2.5 outline-offset-2 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600">
                  <span aria-hidden="true" className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${item.tone}`}>{String(index + 1).padStart(2, "0")}</span>
                  <span className="min-w-0">
                    <strong className="block text-sm font-extrabold text-slate-950">{item.title}</strong>
                    <span className="mt-0.5 block text-xs leading-5 text-slate-600">{item.detail}</span>
                    <span className="mt-0.5 block text-xs font-bold text-blue-700">{item.cta} <span aria-hidden="true">→</span></span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => dismiss("close")}
            className="mt-3 min-h-11 w-full rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Maybe later
          </button>
        </div>
      </div>
      <style jsx global>{`
        .dp-release-backdrop { animation: dpReleaseFade 420ms ease-out both; }
        .dp-release-panel { animation: dpReleaseRise 940ms cubic-bezier(.16, 1, .3, 1) both; }
        .dp-release-card { animation: dpReleaseCard 410ms cubic-bezier(.2, .8, .25, 1) both; }
        @keyframes dpReleaseFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes dpReleaseRise { from { opacity: 0; transform: translateY(64px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes dpReleaseCard { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) {
          .dp-release-backdrop, .dp-release-panel, .dp-release-card { animation: none; }
        }
      `}</style>
    </div>
  );
}


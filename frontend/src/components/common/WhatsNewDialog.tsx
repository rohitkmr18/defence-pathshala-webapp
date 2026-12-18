"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, X } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";

/** Bump the id for each announcement so everyone sees the next one once. */
const ANNOUNCEMENT_ID = "capsule-2026-11";
const STORAGE_KEY = `dp_whatsnew:${ANNOUNCEMENT_ID}`;
const TARGET = "/current-affairs/monthly/2026-11";

// Only calm browsing pages. Never interrupt a mock, a practice session, sign-in or an admin screen.
const showOn = (path: string) =>
  path === "/" || path === "/dashboard" || path === "/library" ||
  (path === "/current-affairs" || path.startsWith("/current-affairs/")) && !path.startsWith(TARGET);

/** One-time "what's new" notice for guests and signed-in learners. Dismissal is remembered in this browser. */
export default function WhatsNewDialog() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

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
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  const dismiss = useCallback((action: "close" | "open") => {
    try { localStorage.setItem(STORAGE_KEY, new Date().toISOString()); } catch { /* ignore */ }
    trackLearningEvent("whats_new_dismiss", { id: ANNOUNCEMENT_ID, action });
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") dismiss("close"); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  if (!visible || !showOn(pathname)) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center" onClick={() => dismiss("close")}>
      <div role="dialog" aria-modal="true" aria-labelledby="whats-new-title" onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-slate-950 px-6 pb-5 pt-6 text-white">
          <button ref={closeRef} type="button" onClick={() => dismiss("close")} aria-label="Close"
            className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-slate-300 transition hover:bg-white/10">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-blue-300">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> What&apos;s new
          </p>
          <h2 id="whats-new-title" className="mt-2 pr-8 text-xl font-black tracking-tight">November 2026 Current Affairs Capsule is out</h2>
        </div>
        <div className="px-6 py-5">
          <ul className="space-y-2 text-sm leading-6 text-slate-700">
            <li>48 pages and 74 dated stories across defence, IR, economy, polity, environment, science and sports.</li>
            <li>40 practice MCQs in the latest paper pattern, with an answer key that flags the traps.</li>
            <li>Read the first 5 pages free. Unlock the full capsule once for 20 coins.</li>
          </ul>
          <div className="mt-5 flex flex-col gap-2 sm:flex-row">
            <Link href={TARGET} onClick={() => dismiss("open")}
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700">
              Read the capsule
            </Link>
            <button type="button" onClick={() => dismiss("close")}
              className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
              Maybe later
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

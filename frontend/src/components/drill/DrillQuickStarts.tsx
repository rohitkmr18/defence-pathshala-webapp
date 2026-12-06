"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, LogIn, PlayCircle, Radar, RefreshCcw, Target } from "lucide-react";
import type { LearnerIntelligence } from "@/lib/learner-intelligence";
import { authUrl } from "@/lib/auth-redirect";
import { useActivePaper, withPaper } from "@/lib/learner-mode";

type Card = { key: string; href: string; icon: typeof Target; title: string; note: string; primary?: boolean };

/** One-tap starts above the Drill builder, built from the learner's own record. */
export default function DrillQuickStarts() {
  const pathname = usePathname();
  const paper = useActivePaper();
  const [state, setState] = useState<{ data: LearnerIntelligence | null; guest: boolean } | null>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/learner-intelligence${paper && paper !== "gs" ? `?paper=${paper}` : ""}`, { cache: "no-store" })
      .then(async (response) => {
        if (!active) return;
        if (response.status === 401) return setState({ data: null, guest: true });
        if (!response.ok) return setState({ data: null, guest: false });
        setState({ data: (await response.json()) as LearnerIntelligence, guest: false });
      })
      .catch(() => active && setState({ data: null, guest: false }));
    return () => { active = false; };
  }, [paper]);

  if (!state) return <div className="mb-6 h-[92px] animate-pulse rounded-2xl bg-white" aria-hidden />;

  const decode: Card = { key: "decode", href: withPaper("/dashboard/question-bank", paper), icon: Radar, title: "Pick from high-yield", note: "Topics UPSC repeats, in Decode" };
  const cards: Card[] = [];
  if (state.guest) {
    cards.push(decode, { key: "login", href: authUrl("/auth/login", pathname), icon: LogIn, title: "Save your drills", note: "Sign in free to keep every answer", primary: true });
  } else if (state.data) {
    const { activeSession, needsAttention, mistakes } = state.data;
    if (activeSession) cards.push({ key: "resume", href: activeSession.resumeHref, icon: PlayCircle, title: "Continue", note: `${activeSession.title} · ${activeSession.completedQuestions}/${activeSession.totalQuestions}`, primary: true });
    if (needsAttention[0]) cards.push({ key: "weak", href: needsAttention[0].href, icon: Target, title: "Fix weakest topic", note: `${needsAttention[0].topic} · ${needsAttention[0].accuracy}%` });
    if (mistakes.practiceHref) cards.push({ key: "mistakes", href: mistakes.practiceHref, icon: RefreshCcw, title: "Re-drill mistakes", note: `${mistakes.unresolved} unresolved` });
    cards.push(decode);
  }
  if (!cards.length) return null;

  return (
    <section aria-label="Quick starts" className="mb-6 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map(({ key, href, icon: Icon, title, note, primary }) => (
        <Link key={key} href={href}
          className={`group flex items-center gap-3 rounded-2xl border p-3.5 transition ${primary ? "border-ink bg-ink text-white hover:bg-slate-800" : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"}`}>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${primary ? "bg-brass text-ink" : "bg-ink text-brass-soft"}`}><Icon className="h-4 w-4" /></span>
          <span className="min-w-0 flex-1">
            <span className={`block text-sm font-black ${primary ? "text-white" : "text-slate-900"}`}>{title}</span>
            <span className={`block truncate text-xs ${primary ? "text-slate-300" : "text-slate-500"}`}>{note}</span>
          </span>
          <ArrowRight className={`h-4 w-4 shrink-0 transition group-hover:translate-x-0.5 ${primary ? "text-brass" : "text-slate-400"}`} />
        </Link>
      ))}
    </section>
  );
}

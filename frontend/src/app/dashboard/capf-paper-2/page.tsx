import { capfP2Allowed, capfP2Rollout } from "@/lib/capf-p2-rollout";
import { capfP2User } from "@/lib/capf-p2-server";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "@/components/common/AppLink";
import { ArrowLeft, BookOpenCheck, Brain, Camera, Clock, PenLine, ScrollText, Sparkles, Target } from "lucide-react";
import CapfP2Evaluator from "@/components/capf-p2/CapfP2Evaluator";
import CapfPaper2Browser from "@/components/public/CapfPaper2Browser";
import { CAPF_P2_YEARS, capfP2Stats, capfP2ThemeCounts } from "@/lib/capf-paper2-pyqs";

export const metadata: Metadata = {
  title: "CAPF Paper II: essay and argument PYQs and answer evaluation | Defence Pathshala",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

type Tab = "pyqs" | "evaluate";

/** One home for CAPF Paper II: the official Q1/Q2 PYQs, and the answer evaluator beside them. */
export default async function CapfPaper2Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab: Tab = (await searchParams).tab === "evaluate" ? "evaluate" : "pyqs";
  const rollout = capfP2Rollout();
  const evaluatorUser = rollout !== "off" ? await capfP2User().catch(() => null) : null;
  const evaluatorLive = capfP2Allowed(rollout, evaluatorUser);
  const stats = capfP2Stats();
  const themes = capfP2ThemeCounts();
  const tabs: { id: Tab; label: string; note: string; icon: typeof ScrollText }[] = [
    { id: "pyqs", label: "PYQs", note: `${stats.total} questions, ${stats.firstYear}–${stats.lastYear}`, icon: ScrollText },
    { id: "evaluate", label: "Evaluation engine", note: evaluatorLive ? "Get your answer marked" : "Coming soon", icon: Brain },
  ];
  return (
    <main className="mx-auto max-w-5xl space-y-5 p-4 pb-28 text-slate-900 sm:p-6">
      <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-ink"><ArrowLeft aria-hidden className="size-4" /> Dashboard</Link>
      <header className="relative isolate overflow-hidden rounded-3xl bg-ink px-5 py-6 text-white shadow-md sm:px-8 sm:py-8">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.22em] text-brass-soft">CAPF (AC) · Paper II</p>
        <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Essay and argument practice</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          Every Q1 essay topic and Q2 for-and-against statement UPSC set from {stats.firstYear} to {stats.lastYear}, word for word, tagged by theme. Pick one, write it, and get it marked out of 20 when evaluation is available. Evaluation costs 10 coins per completed answer.
        </p>
      </header>

      <nav aria-label="Paper II view" className="grid grid-cols-2 gap-1 rounded-2xl bg-ink p-1 shadow-sm">
        {tabs.map((t) => {
          const on = t.id === tab;
          return (
            <Link key={t.id} href={t.id === "pyqs" ? "/dashboard/capf-paper-2" : "/dashboard/capf-paper-2?tab=evaluate"} aria-current={on ? "page" : undefined} scroll={false}
              className={`flex min-h-14 items-center justify-center gap-2.5 rounded-xl px-3 text-left transition ${on ? "bg-white text-ink shadow" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <t.icon aria-hidden className={`size-5 shrink-0 ${on ? "text-ink" : "text-brass-soft"}`} />
              <span className="leading-tight">
                <span className="block text-sm font-extrabold">{t.label}</span>
                <span className={`block text-[11px] font-semibold ${on ? "text-slate-500" : "text-slate-400"}`}>{t.note}</span>
              </span>
            </Link>
          );
        })}
      </nav>

      {tab === "pyqs" ? (
        // Clip, not the global overflow-x:hidden: a scroll container here pushed the sticky filter bar over the first lines.
        <section aria-label="Paper II PYQs" className="overflow-x-clip! rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <CapfPaper2Browser years={CAPF_P2_YEARS} themes={themes.map((t) => t.theme)} canEvaluate={evaluatorLive} />
        </section>
      ) : evaluatorLive && evaluatorUser ? (
        <Suspense fallback={null}><CapfP2Evaluator key={evaluatorUser.id} learnerId={evaluatorUser.id} /></Suspense>
      ) : (
        <section aria-labelledby="eval-soon" className="space-y-4">
          <div className="rounded-3xl border border-brass/40 bg-gradient-to-br from-[#fffaf0] to-white p-5 shadow-sm sm:p-7">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brass-soft/40 px-3 py-1 text-xs font-extrabold text-ink"><Sparkles aria-hidden className="size-3.5" /> Coming soon</span>
            <h2 id="eval-soon" className="mt-3 text-xl font-black tracking-tight text-ink sm:text-2xl">Your answer, marked like UPSC would</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">Choose a past question or your own essay or for-and-against statement, then get marks out of 20 with comments on each criterion, what worked and what to fix next. Each completed evaluation costs 10 coins. Start writing practice now from the PYQs tab.</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                [PenLine, "Type your answer", "Live word count against UPSC’s 300 words, with a timer."],
                [Camera, "Or photograph your page", "Upload up to 4 photos of a handwritten answer."],
                [Target, "Marked out of 20", "A strict UPSC-style rubric. An average answer scores 6 to 8."],
                [BookOpenCheck, "Fix these next", "Criterion-wise comments, a model structure and a full model answer."],
                [Clock, "Your history", "Every evaluation saved, so you can see marks rise."],
              ].map(([I, t, n]) => {
                const Icon = I as typeof Clock;
                return (
                  <li key={t as string} className="flex gap-3 rounded-2xl bg-white p-3 ring-1 ring-slate-200">
                    <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-ink" />
                    <span><span className="block text-sm font-extrabold text-ink">{t as string}</span><span className="block text-xs text-slate-600">{n as string}</span></span>
                  </li>
                );
              })}
            </ul>
            <Link href="/dashboard/capf-paper-2" className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-extrabold text-white hover:bg-ink-3"><ScrollText aria-hidden className="size-4" /> Pick a question to practise</Link>
          </div>
        </section>
      )}
    </main>
  );
}



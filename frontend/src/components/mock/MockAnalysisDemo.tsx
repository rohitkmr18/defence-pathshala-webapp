import { ChevronDown, BarChart3 } from "lucide-react";
import type { MockPaperId } from "@/lib/mock/papers";

/**
 * Collapsible product demo for the mock catalogue. Every figure below is ILLUSTRATIVE and invented
 * for this card; it is never a real student's result and uses no question content. It previews only
 * analysis the result screen really has: score story, subject accuracy, question map, time per
 * question, fix list, filtered solutions and the comparison with your previous attempt.
 * Server component on a native <details>: the text stays in the page for search engines and the
 * summary is keyboard-operable (Enter / Space) with no script.
 */
type DemoPaper = MockPaperId | "afcat-full" | "nda-gat";
const SUBJECTS: Record<DemoPaper, [string, number][]> = {
  "afcat-full": [["English", 78], ["General Awareness", 61], ["Numerical Ability", 68], ["Reasoning", 55]],
  "nda-gat": [["English", 78], ["Science", 61], ["History", 68], ["Geography", 55]],
  "cds-maths": [["Arithmetic", 78], ["Algebra", 61], ["Geometry", 68]],
  "nda-maths": [["Algebra", 78], ["Calculus", 61], ["Trigonometry", 68]],
  "cds-gk": [["History", 78], ["Polity", 71], ["Geography", 64], ["Science & Tech", 52]],
  "cds-english": [["Vocabulary", 76], ["Grammar", 69], ["Reading comprehension", 63], ["Sentence organisation", 48]],
  "capf-p1": [["History", 74], ["Polity", 68], ["Economy", 59], ["Mental ability", 46]],
};
// 40 example questions: C correct, W wrong, S skipped (pattern is made up).
const MAP = "CCWCSCCWCCCSWCCCWCCSCCWCCCSCWCCCCWSCCWCC".split("");
const MAP_LABEL = { C: "Correct", W: "Wrong", S: "Skipped" } as const;
const MAP_STYLE = { C: "bg-emerald-500", W: "bg-rose-500", S: "bg-slate-300" } as const;

const BENEFITS = [
  "See exactly where marks went: earned, lost to wrong answers, and left on skipped questions.",
  "Find your weakest subjects and topics, with a suggested next move.",
  "Check your pace: how long each question took you.",
  "Review every solution, filtered by wrong, skipped, marked or correct.",
  "Retake the same mock and see how your score changed against your previous attempt.",
];

export default function MockAnalysisDemo({ paper }: { paper: DemoPaper }) {
  const subjects = SUBJECTS[paper];
  const weakest = subjects.reduce((a, b) => (b[1] < a[1] ? b : a));
  const stats: [string, string, string][] = [
    ["Accuracy", "70.0%", "of attempted"], ["Attempted", "100/120", "83% of the paper"],
    ["Time used", "1h 48m", "~54s per question"], ["Lost to negatives", "−8.33", "30 wrong answers"],
  ];
  return (
    <section id="analysis-demo" tabIndex={-1} aria-labelledby="analysis-demo-title" className="scroll-mt-20 rounded-3xl border border-brass/40 bg-gradient-to-br from-ink to-ink-2 text-white shadow-lg shadow-slate-900/10">
      <details className="group">
        <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-3xl p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass-soft sm:p-5 [&::-webkit-details-marker]:hidden">
          <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-brass/40 bg-white/5 text-brass-soft"><BarChart3 className="h-5 w-5" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-brass-soft">After you submit</span>
            <span id="analysis-demo-title" className="mt-0.5 block text-base font-black leading-snug tracking-tight sm:text-lg">Know what to fix before your next attempt</span>
            <span className="mt-0.5 block text-xs text-slate-300 group-open:hidden">Preview the score, timing and revision insights after submission.</span>
            <span aria-hidden className="mt-2.5 block group-open:hidden">
              <span className="flex flex-wrap gap-[3px]">
                {MAP.slice(0, 24).map((o, i) => <span key={i} className={`h-2.5 w-2.5 rounded-[3px] ${MAP_STYLE[o as keyof typeof MAP_STYLE]}`} />)}
              </span>
              <span className="mt-1.5 block text-[11px] leading-tight text-slate-300"><span className="font-bold tabular-nums text-white">Example: 50.00 net · −8.33 negatives</span> · Illustrative, not a real result</span>
            </span>
          </span>
          <span className="flex shrink-0 items-center gap-1 text-xs font-bold text-brass-soft">
            <span className="hidden sm:inline group-open:hidden">View example</span>
            <span className="hidden sm:group-open:inline">Hide example</span>
            <ChevronDown aria-hidden className="h-5 w-5 transition-transform group-open:rotate-180" />
          </span>
        </summary>

        <div className="space-y-5 border-t border-white/10 p-4 sm:p-6">
          <p className="inline-flex rounded-full border border-brass/50 bg-brass/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-brass-soft">
            Illustrative example · not a real student’s result
          </p>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl bg-white p-4 text-slate-900 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">Sample scorecard · numbers are illustrative</p>
              <p className="mt-1 text-4xl font-black tabular-nums text-ink">50.00<span className="text-base font-bold text-slate-500"> / 100</span></p>
              <dl className="mt-3 grid grid-cols-2 gap-2">
                {stats.map(([k, v, hint]) => (
                  <div key={k} className="rounded-xl bg-slate-50 p-2.5">
                    <dt className="text-[11px] font-semibold text-slate-600">{k}</dt>
                    <dd className="text-lg font-black tabular-nums text-ink">{v}</dd>
                    <dd className="text-[11px] text-slate-500">{hint}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-4 text-sm font-bold text-ink">The score story</h3>
              <ul className="mt-2 space-y-1.5 text-sm tabular-nums">
                <li className="flex justify-between"><span>Earned · 70 correct</span><span className="font-bold text-emerald-700">+58.33</span></li>
                <li className="flex justify-between"><span>Negatives · 30 wrong</span><span className="font-bold text-rose-700">−8.33</span></li>
                <li className="flex justify-between border-t border-slate-200 pt-1.5"><span className="font-semibold">Net score</span><span className="font-black">50.00</span></li>
              </ul>
            </div>

            <div className="rounded-2xl bg-white p-4 text-slate-900 sm:p-5">
              <h3 className="text-sm font-bold text-ink">Accuracy by subject</h3>
              <ul className="mt-3 space-y-2.5">
                {subjects.map(([name, pct]) => (
                  <li key={name}>
                    <div className="flex justify-between text-sm"><span className="font-medium">{name}</span><span className="font-bold tabular-nums">{pct}%</span></div>
                    <div aria-hidden className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-ink" style={{ width: `${pct}%` }} /></div>
                  </li>
                ))}
              </ul>
              <h3 className="mt-4 text-sm font-bold text-ink">Where your marks went</h3>
              <ul aria-label="Example question map" className="mt-2 flex flex-wrap gap-1">
                {MAP.map((o, i) => (
                  <li key={i} aria-label={`Example question ${i + 1}: ${MAP_LABEL[o as keyof typeof MAP_LABEL]}`} className={`h-4 w-4 rounded-sm ${MAP_STYLE[o as keyof typeof MAP_STYLE]}`} />
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-slate-600"><span className="font-semibold text-emerald-700">Green</span> correct · <span className="font-semibold text-rose-700">red</span> wrong · <span className="font-semibold text-slate-600">grey</span> skipped</p>
              <p className="mt-4 rounded-xl border border-brass/50 bg-[#fbf6e4] p-3 text-sm text-ink">
                <span className="font-bold">Next best move (example): </span>spend your next session on {weakest[0]}, your lowest subject at {weakest[1]}%.
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold text-white">What you get after every mock</h3>
            <ul className="mt-2 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
              {BENEFITS.map((b) => (
                <li key={b} className="flex gap-2"><span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brass-soft" />{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </section>
  );
}

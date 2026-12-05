import { EXAM_REGISTRY } from "@/lib/exam-registry";
import { Reveal, Eyebrow } from "./motion";

const ORDER = ["cds", "capf", "nda", "afcat"];

/** Exam × paper availability, read straight from the exam registry so it can never drift. */
export default function CoverageMatrix() {
  const exams = EXAM_REGISTRY.filter((e) => e.status === "live").sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
  return (
    <section aria-labelledby="coverage-title" className="bg-field py-20 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal><Eyebrow>Coverage</Eyebrow></Reveal>
        <Reveal delay={0.05}><h2 id="coverage-title" className="mt-4 text-3xl font-black tracking-tight text-ink sm:text-4xl">One system. Four exams.</h2></Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {exams.map((exam, i) => (
            <Reveal key={exam.slug} delay={i * 0.06}>
              <div className="h-full rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-xl font-black text-ink">{exam.slug === "capf" ? "CAPF AC" : exam.label}</h3>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">{exam.conductingBody}</span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{exam.fullName}</p>
                <ul className="mt-4 space-y-2">
                  {exam.papers.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 border-t border-slate-100 pt-2 text-sm">
                      <span className="min-w-0 truncate font-semibold text-slate-700">{p.label.split(" · ")[0]}</span>
                      {p.status === "live"
                        ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />Live</span>
                        : <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">Coming soon</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

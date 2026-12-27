import { Award, FileText, ListChecks, PlayCircle } from "lucide-react";

export const metadata = { title: "Steps before", robots: { index: false, follow: false } };
const STEPS = [
  { icon: PlayCircle, title: "Watch", note: "A short lesson on one idea, with speed control and resume." },
  { icon: FileText, title: "Revise", note: "A revision sheet with the formulas, diagrams and traps to remember." },
  { icon: ListChecks, title: "Practise", note: "Exam-style MCQs right after the lesson, each with an explanation." },
  { icon: Award, title: "Prove", note: "A graded test closes every module, so you know where you stand." },
];

/** Test build only: the old steps, for a before and after picture. */
export default function Page() {
  return (
    <main className="dp-learn mx-auto max-w-6xl p-4 text-slate-900 sm:p-6">
      <section aria-labelledby="how-title" className="space-y-3">
        <h2 id="how-title" className="text-xl font-black tracking-tight text-ink">How every lesson works</h2>
        <ol className="grid gap-3 sm:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="font-mono text-[10px] font-bold text-slate-400">0{i + 1}</span>
              <s.icon aria-hidden className="mt-1 size-6 text-ink" />
              <p className="mt-2 font-extrabold text-ink">{s.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{s.note}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}

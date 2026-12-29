import Link from "@/components/common/AppLink";
import { ArrowRight, BookOpen, Crosshair } from "lucide-react";
import type { PublicQuestion } from "@/lib/seo-data";
import { buildPracticeSessionUrl } from "@/lib/question-filters";
import { PYQ_SET_SIZES } from "@/lib/pyq-practice-pilot";

interface Props {
  exam: string;
  subject: string;
  paper?: "gs";
  origin: string;
  returnTo: string;
  questions: PublicQuestion[];
}

export default function PyqPracticeStarter({ exam, subject, paper, origin, returnTo, questions }: Props) {
  const sample = questions.find(q =>
    q.question.trim() && q.question.length <= 320 && !/<[^>]+>|https?:\/\/|\[image/i.test(q.question) &&
    /^[A-D]$/.test(q.finalOpt || "") &&
    [q.optA, q.optB, q.optC, q.optD].every(option => option?.trim() && !/<[^>]+>|https?:\/\/|\[image/i.test(option)),
  );
  const options = sample ? [sample.optA, sample.optB, sample.optC, sample.optD] : [];
  const sizes = PYQ_SET_SIZES.filter(size => questions.length >= size);

  return (
    <section aria-labelledby="pyq-starter-title" className="mb-10 overflow-hidden rounded-3xl border border-brass/30 bg-ink text-white shadow-xl shadow-slate-900/10">
      <div className="grid gap-5 p-5 sm:p-7 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.19em] text-brass-soft">
            <Crosshair aria-hidden className="h-4 w-4" /> Start a drill
          </p>
          <h2 id="pyq-starter-title" className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">Practise {exam} {subject}</h2>
          <p className="dp-description mt-2 max-w-sm text-sm leading-6 text-slate-300">Choose a set of previous year questions. See the answer after each question and your score at the end.</p>
          {sizes.length > 0 ? (
            <ul aria-label="Choose a question set" className="mt-5 grid grid-cols-3 gap-2">
              {sizes.map(size => (
                <li key={size}>
                  <Link prefetch={false} href={buildPracticeSessionUrl({ exams: [exam], subjects: [subject], limit: size, origin, returnTo }) + (paper === "gs" ? "&paper=gs" : "")}
                    className={`flex min-h-14 min-w-0 flex-col items-center justify-center rounded-xl border px-1 py-2 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brass ${size === sizes[0] ? "border-brass bg-brass font-bold text-ink hover:bg-brass-soft" : "border-white/20 bg-white/5 text-white hover:bg-white/10"}`}>
                    <span className="text-lg font-black tabular-nums leading-none">{size}</span>
                    <span className="mt-1 text-xs">questions</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : <Link href="#subject-questions" className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-brass-soft underline">Browse available questions <ArrowRight aria-hidden className="h-4 w-4" /></Link>}
          {sizes.length > 0 && <p className="dp-description mt-3 text-xs leading-5 text-slate-300">No sign-in required. Save your progress after seeing your results, if you want.</p>}
        </div>
        {sample && (
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
            <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-wide text-brass-soft">
              <BookOpen aria-hidden className="h-3.5 w-3.5" /> From the archive
            </p>
            <p className="mt-1 text-xs font-medium text-slate-300">{[sample.exam, sample.year, sample.cycle, sample.paper].filter(Boolean).join(" · ")}</p>
            <p className="mt-3 whitespace-pre-line break-words text-sm font-semibold leading-6">{sample.question}</p>
            <ol type="A" className="mt-2 list-[upper-alpha] space-y-1 pl-5 text-sm text-slate-200">
              {options.map((option, i) => <li key={i} className="whitespace-pre-line break-words pl-1">{option}</li>)}
            </ol>
            <details className="mt-3 rounded-lg border border-white/10 px-3">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold text-brass-soft">Reveal recorded answer</summary>
              <p className="pb-2 text-sm font-semibold">{sample.finalOpt}. {options["ABCD".indexOf(sample.finalOpt || "")]}</p>
              {sample.explanation && <p className="whitespace-pre-line break-words pb-3 text-sm leading-6 text-slate-200">{sample.explanation}</p>}
            </details>
          </div>
        )}
      </div>
    </section>
  );
}

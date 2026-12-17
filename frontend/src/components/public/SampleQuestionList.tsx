import MathText from "@/components/common/MathText";
import type { PublicSampleQuestion } from "@/lib/mock/public-sample-question";

const LETTERS = ["A", "B", "C", "D"] as const;

/** Server-rendered list of sample questions; answers sit in <details> so the learner can try first. */
export default function SampleQuestionList({ questions }: { questions: PublicSampleQuestion[] }) {
  return (
    <ol className="mt-5 space-y-4">
      {questions.map((q, n) => (
        <li key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold text-slate-500">{q.subject} · {q.source}</p>
          <h3 className="mt-2 whitespace-pre-line text-base font-bold leading-7 sm:text-lg">
            <span className="mr-2 text-blue-700">Q{n + 1}.</span>
            <MathText text={q.question} />
          </h3>
          <ol className="mt-3 space-y-1.5 text-sm sm:text-base">
            {q.options.map((o, i) => (
              <li key={i} className="flex gap-2"><span className="font-bold text-slate-500">({LETTERS[i]})</span><MathText text={o} /></li>
            ))}
          </ol>
          <details className="mt-4 rounded-xl bg-slate-50 p-3">
            <summary className="cursor-pointer text-sm font-bold text-blue-700">Show answer and explanation</summary>
            <p className="mt-2 text-sm font-bold text-emerald-700">Answer: ({LETTERS[q.answer]}) <MathText text={q.options[q.answer]} /></p>
            <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700"><MathText text={q.explanation} /></p>
          </details>
        </li>
      ))}
    </ol>
  );
}

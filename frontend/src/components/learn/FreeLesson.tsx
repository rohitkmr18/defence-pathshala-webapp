"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Check, FileText, ListChecks, Loader2, PlayCircle, RotateCcw, X } from "lucide-react";
import { storePost } from "@/app/learn/courses/store-client";
import { trackLearningEvent } from "@/lib/learning-events";
import TrailerPlayer from "./TrailerPlayer";

type Free = {
  lesson: string;
  module: string;
  duration: number | null;
  video: string | null;
  reading: string[];
  questions: { stem: string; options: string[] }[];
};
type Check = { score: number; total: number; review: { correct: number; explanation: string }[] };
type Step = "video" | "reading" | "quiz";

/** The whole first lesson, free: watch it, revise it, then try its practice quiz. `enrol` is the page's own buy button. */
export default function FreeLesson({ sku, fallbackTitle, enrol, onDetails }: { sku: string; fallbackTitle: string; enrol: ReactNode; onDetails: () => void }) {
  const [data, setData] = useState<Free | null>();
  const [step, setStep] = useState<Step>("video");
  const [answers, setAnswers] = useState<number[]>([]);
  const [q, setQ] = useState(0);
  const [result, setResult] = useState<Check>();
  const [busy, setBusy] = useState(false);
  const [nearEnd, setNearEnd] = useState(false);
  const go = (next: Step) => {
    setStep(next);
    requestAnimationFrame(() => document.getElementById("free-lesson")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  useEffect(() => {
    storePost<Free>("free", { sku }).then(setData).catch(() => setData(null));
  }, [sku]);

  async function submit() {
    setBusy(true);
    try {
      const checked = await storePost<Check>("free_check", { sku, answers });
      setResult(checked);
      trackLearningEvent("free_lesson_quiz_done", { sku, score: checked.score, total: checked.total }, sku);
    } catch {
      /* stay on the quiz; the learner can retry */
    } finally {
      setBusy(false);
    }
  }

  if (data === undefined) return <div className="grid aspect-video place-items-center rounded-2xl bg-field"><Loader2 aria-label="Loading" className="size-6 animate-spin text-slate-400" /></div>;
  // Until the free-lesson function exists, the video alone is free.
  if (data === null) return <TrailerPlayer sku={sku} kind="lesson" label={fallbackTitle} />;

  const steps: { id: Step; label: string; icon: typeof PlayCircle; ok: boolean }[] = [
    { id: "video", label: "Video", icon: PlayCircle, ok: !!data.video },
    { id: "reading", label: "Revision sheet", icon: FileText, ok: data.reading.length > 0 },
    { id: "quiz", label: "Practice quiz", icon: ListChecks, ok: data.questions.length > 0 },
  ];
  const question = data.questions[q];
  const pctScore = result ? Math.round((result.score * 100) / result.total) : 0;

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-emerald-700">Free lesson · {data.module.replace(/^\d+\.\s*/, "")}</p>
        <h3 className="mt-1 text-xl font-black tracking-tight text-ink">{data.lesson}</h3>
      </div>
      <nav aria-label="Lesson steps" className="sticky top-16 z-10 grid grid-cols-3 gap-1 rounded-2xl bg-field/95 p-1 shadow-sm backdrop-blur">
        {steps.filter((s) => s.ok).map((s, i) => (
          <button key={s.id} type="button" onClick={() => go(s.id)} aria-current={step === s.id ? "step" : undefined}
            className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold sm:text-sm ${step === s.id ? "bg-white text-ink shadow" : "text-slate-600 hover:text-ink"}`}>
            <span className="font-mono text-[10px] text-slate-400">{i + 1}</span><s.icon aria-hidden className="size-4" /> {s.label}
          </button>
        ))}
      </nav>

      {step === "video" && data.video && (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-2xl bg-black shadow">
            <video className="aspect-video w-full" src={data.video} controls playsInline controlsList="nodownload" disablePictureInPicture onContextMenu={(e) => e.preventDefault()}
              onPlay={() => trackLearningEvent("free_lesson_start", { sku }, sku)}
              onTimeUpdate={(e) => { const v = e.currentTarget; if (v.duration && v.currentTime / v.duration > 0.85) setNearEnd(true); }}
              onEnded={() => setNearEnd(true)} />
            {nearEnd && (
              // As the video ends, the next step sits on the video itself: no scrolling needed.
              <div className="absolute inset-x-2 bottom-12 flex flex-wrap justify-center gap-2 sm:bottom-14">
                <button type="button" onClick={() => go("reading")} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-white px-4 text-sm font-extrabold text-ink shadow-lg"><FileText aria-hidden className="size-4" /> Start the revision sheet</button>
                <button type="button" onClick={() => go("quiz")} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-brass-soft px-4 text-sm font-extrabold text-ink shadow-lg"><ListChecks aria-hidden className="size-4" /> Start the quiz</button>
              </div>
            )}
          </div>
          <button type="button" onClick={() => go("reading")} className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-extrabold text-white">Next: revision sheet</button>
        </div>
      )}

      {step === "reading" && (
        <div className="space-y-3">
          {data.reading.map((src, i) => (
            <figure key={src} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <img className="w-full" src={src} alt={`${data.lesson} revision sheet, page ${i + 1}`} loading={i ? "lazy" : "eager"} />
            </figure>
          ))}
          <div className="sticky bottom-[calc(9rem+env(safe-area-inset-bottom))] z-10 flex justify-center lg:bottom-4">
            <button type="button" onClick={() => go("quiz")} className="inline-flex min-h-12 items-center gap-1.5 rounded-xl bg-ink px-5 text-sm font-extrabold text-white shadow-xl"><ListChecks aria-hidden className="size-4" /> Start the practice quiz</button>
          </div>
        </div>
      )}

      {step === "quiz" && (result ? (
        <div className="space-y-3">
          <div className={`flex flex-wrap items-center gap-4 rounded-2xl p-4 ${pctScore >= 70 ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-amber-50 ring-1 ring-amber-200"}`}>
            <p className="text-3xl font-black tabular-nums text-ink">{pctScore}%</p>
            <p className="min-w-0 flex-1 text-sm text-slate-700">{result.score} of {result.total} correct. {pctScore >= 70 ? "That’s how every lesson in the course works." : "The revision sheet covers every question here. Worth a second look."}</p>
            <button type="button" onClick={() => { setResult(undefined); setAnswers([]); setQ(0); }} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-ink"><RotateCcw aria-hidden className="size-4" /> Retake</button>
          </div>
          <ol className="space-y-2">
            {result.review.map((r, i) => {
              const right = answers[i] === r.correct;
              return (
                <li key={i} className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
                  <p className="flex gap-2 font-bold text-ink"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white ${right ? "bg-emerald-600" : "bg-rose-600"}`}>{right ? <Check aria-hidden className="size-3" strokeWidth={4} /> : <X aria-hidden className="size-3" strokeWidth={4} />}</span>{data.questions[i]?.stem}</p>
                  <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-900">Correct: {data.questions[i]?.options[r.correct]}</p>
                  <p className="mt-2 text-slate-700">{r.explanation}</p>
                </li>
              );
            })}
          </ol>
          <div className="rounded-2xl bg-ink p-4 text-white">
            <p className="font-extrabold">Liked this lesson? The rest of the course works the same way.</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
              <div className="w-full sm:w-72">{enrol}</div>
              <button type="button" onClick={onDetails} className="min-h-11 text-sm font-bold text-slate-200 underline underline-offset-4 hover:text-white">See what’s included</button>
            </div>
          </div>
        </div>
      ) : question ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">Question {q + 1} of {data.questions.length}</p>
          <p className="mt-2 font-bold leading-snug text-ink">{question.stem}</p>
          <div className="mt-3 grid gap-2">
            {question.options.map((o, i) => {
              const on = answers[q] === i;
              return (
                <button key={i} type="button" aria-pressed={on} onClick={() => { const a = answers.slice(); a[q] = i; setAnswers(a); }}
                  className={`flex min-h-11 items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm ${on ? "border-ink bg-ink text-white" : "border-slate-200 hover:border-slate-400"}`}>
                  <span className={`grid size-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-black ${on ? "bg-brass-soft text-ink" : "bg-field text-slate-600"}`}>{"ABCD"[i]}</span>{o}
                </button>
              );
            })}
          </div>
          <div className="mt-4 flex justify-between gap-2">
            <button type="button" disabled={q === 0} onClick={() => setQ(q - 1)} className="text-sm font-bold text-slate-600 disabled:opacity-30">← Previous</button>
            <button type="button" disabled={answers[q] === undefined || busy}
              onClick={() => (q < data.questions.length - 1 ? setQ(q + 1) : submit())}
              className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-extrabold text-white disabled:opacity-40">
              {busy ? "Checking…" : q < data.questions.length - 1 ? "Next question" : "Check answers"}
            </button>
          </div>
        </div>
      ) : null)}
    </div>
  );
}

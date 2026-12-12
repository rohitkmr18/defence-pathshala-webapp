"use client";

import Link from "next/link";
import { recordSectionalStage } from "@/lib/mock/paid-growth-events";
import MathText from "@/components/common/MathText";
import SectionalQuestionText from "./SectionalQuestionText";
import SectionalDebrief, { type SectionalResult } from "./SectionalDebrief";
import { useEffect, useState } from "react";

const letters = ["A", "B", "C", "D"] as const;
type Letter = typeof letters[number];
type Question = { id: string; position: number; stem: string; options: Record<Letter, string>; visualAlt?: string | null; passage?: string | null };
type Player = { attemptId: string; runId: string; runNumber: number; count: number; exam: string; subject: string; topic: string;
  expiresAt: string; serverTime: string; submittedAt: string | null; correctPoints?: number; wrongPoints?: number; pointsDivisor?: number; selected: Record<string, Letter>; questions: Question[] };
type Result = SectionalResult;
type ArchivedResult = Result & Pick<Player,"submittedAt"|"runNumber"|"correctPoints"|"wrongPoints"|"pointsDivisor">;

async function get<T>(query: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch("/api/sectionals?" + query, { cache: "no-store", signal });
  if (!response.ok) throw new Error("Could not open this attempt. Sign in with the account that started it.");
  return response.json();
}
async function mutate(body: object) {
  const response = await fetch("/api/sectionals", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await response.json() as { status?: string };
  if (!response.ok && data.status !== "expired") throw new Error("Your last action didn’t save. Please try again.");
  return data.status;
}

export default function SectionalPlayer({ attemptId, reviewId }: { attemptId: string; reviewId?: string }) {
  const [attempt, setAttempt] = useState<Player | null>(null);
  const [answers, setAnswers] = useState<Record<string, Letter>>({});
  const [position, setPosition] = useState(1);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  async function reload() {
    const next = await get<Player>("attempt="+encodeURIComponent(attemptId));
    setAttempt(next); setAnswers(next.selected); setPosition(1); setConfirmSubmit(false);
    setResult(next.submittedAt ? await get<Result>("result="+encodeURIComponent(next.runId)) : null);
  }
  useEffect(() => {
    const controller = new AbortController();
    get<Player>("attempt="+encodeURIComponent(attemptId),controller.signal)
      .then(async value => {
        if (reviewId) {
          const marked = await get<ArchivedResult>("attempt="+encodeURIComponent(attemptId)+"&archive="+encodeURIComponent(reviewId),controller.signal);
          if (!controller.signal.aborted) {
            const {submittedAt,runNumber,correctPoints,wrongPoints,pointsDivisor} = marked;
            setAttempt({...value,runId:reviewId,submittedAt,runNumber,correctPoints,wrongPoints,pointsDivisor});
            setAnswers({}); setResult(marked);
          }
          return;
        }
        const marked = value.submittedAt ? await get<Result>("result="+encodeURIComponent(value.runId),controller.signal) : null;
        if (!controller.signal.aborted) { setAttempt(value); setAnswers(value.selected); setResult(marked); }
      })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Could not open this attempt."); });
    return () => controller.abort();
  }, [attemptId, reviewId]);

  useEffect(() => {
    if (!reviewId && result && attempt?.submittedAt) recordSectionalStage("debrief_view", attempt);
  }, [attempt, result, reviewId]);

  useEffect(() => {
    if (!attempt || attempt.submittedAt) return;
    const end = Date.parse(attempt.expiresAt);
    const offset = Date.parse(attempt.serverTime)-Date.now();
    const tick = () => setRemaining(Math.max(0,Math.ceil((end-Date.now()-offset)/1000)));
    tick();
    const timer = window.setInterval(tick,500);
    return () => window.clearInterval(timer);
  }, [attempt]);

  async function save(choice: Letter | null) {
    if (!attempt || pending || remaining === 0 || attempt.submittedAt) return;
    setPending(true); setError("");
    try {
      const state = await mutate({ action:"answer", runId:attempt.runId, position, choice });
      if (state === "expired") { setRemaining(0); return; }
      if (state !== "saved") throw new Error("This answer did not save.");
      setAnswers(prev => {
        const next = { ...prev };
        if (choice === null) delete next[position]; else next[position]=choice;
        return next;
      });
    } catch(e) { setError(e instanceof Error?e.message:"Could not save your answer."); }
    finally { setPending(false); }
  }
  async function finish(retake = false) {
    if (!attempt || pending) return;
    setPending(true);setError("");
    try {
      const state = await mutate({ action:retake?"retake":"submit",runId:attempt.runId,attemptId:attempt.attemptId });
      if (retake ? !["restarted","resumed"].includes(state??"") : state!=="submitted") throw new Error("Please retry.");
      if (!retake) recordSectionalStage("submit", attempt);
      await reload();
    } catch(e) { setError(e instanceof Error?e.message:"Please retry."); }
    finally { setPending(false); }
  }

  const q = attempt?.questions.find(item=>item.position===position);
  const clock = remaining === null ? "--:--" : Math.floor(remaining/60).toString().padStart(2,"0")+":"+(remaining%60).toString().padStart(2,"0");
  return <main className="min-h-screen bg-field">
    <div className="mx-auto max-w-4xl space-y-5 px-4 py-6 sm:px-6">
      <Link href="/mock-tests?mode=sectional" className="inline-block text-sm font-bold text-blue-700 hover:underline">Back to Sectional Tests</Link>
      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-900">{error}</p>}
      {!attempt && !error && <p role="status">Loading your attempt…</p>}
      {attempt && <header className="flex flex-wrap items-end justify-between gap-3 rounded-3xl bg-ink p-5 text-white sm:p-7">
        <div><p className="font-mono text-xs uppercase tracking-widest text-brass-soft">{attempt.exam} · Sectional Test</p>
          <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{attempt.topic}</h1>
          <p className="mt-2 text-sm text-slate-200">{attempt.count} questions · Attempt {attempt.runNumber}</p></div>
        {!attempt.submittedAt && <p className="font-mono text-2xl tabular-nums" aria-label={clock+" remaining"}>{clock}</p>}
      </header>}
      {result && reviewId && <Link href={`/mock-tests/sectional/${attemptId}`} className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-ink">Open current attempt</Link>}
      {result && attempt && <SectionalDebrief key={attempt.runId} result={result} marking={attempt} questions={attempt.questions} pending={pending} onRetake={reviewId ? undefined : ()=>void finish(true)} />}
      {attempt && !attempt.submittedAt && q && <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <p className="text-sm font-bold text-slate-600">Question {position} of {attempt.count} · {Object.keys(answers).length} answered</p>
        <fieldset className="mt-4 min-w-0 space-y-2" disabled={pending||remaining===0||remaining===null}>
          <legend className="sr-only">Answer choices for question {position}</legend>
          <SectionalQuestionText text={q.stem} className="mb-4 text-base sm:text-lg" />
          {q.passage && <details open key={q.id} className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900">
            <summary className="cursor-pointer font-semibold">Read the passage</summary>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{q.passage}</p>
          </details>}
          {q.visualAlt && (
            // eslint-disable-next-line @next/next/no-img-element -- authenticated, no-cache image; optimizer cannot forward learner cookies.
            <img className="mb-4 block h-auto max-h-80 max-w-full rounded-lg bg-white p-2" alt={q.visualAlt}
              src={`/api/sectionals?attempt=${encodeURIComponent(attemptId)}&diagram=${q.position}`} />
          )}
          {letters.map(letter=><label key={letter} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-sm ${answers[position]===letter?"border-blue-700 bg-blue-50":"border-slate-200"}`}>
            <input type="radio" name={"answer-"+position} className="size-4 shrink-0 accent-blue-700" checked={answers[position]===letter} onChange={()=>void save(letter)} />
            <span className="min-w-0 whitespace-pre-line [overflow-wrap:anywhere] [&_.katex-display]:overflow-x-auto"><strong>{letter}.</strong> <MathText text={q.options[letter]} /></span>
          </label>)}
        </fieldset>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" disabled={position<=1||pending} onClick={()=>setPosition(x=>x-1)} className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold disabled:opacity-40">Previous</button>
          <button type="button" disabled={position>=attempt.count||pending} onClick={()=>setPosition(x=>x+1)} className="min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold disabled:opacity-40">Next</button>
          <button type="button" disabled={!answers[position]||pending||remaining===0} onClick={()=>void save(null)} className="min-h-11 px-2 text-sm font-semibold text-slate-600 disabled:opacity-40">Clear</button>
        </div>
        <nav className="mt-5 flex flex-wrap gap-1.5" aria-label="Questions">
          {attempt.questions.map(item=><button type="button" key={item.id} aria-label={`Question ${item.position}${answers[item.position]?", answered":""}`} aria-current={position===item.position?"step":undefined}
            disabled={pending} onClick={()=>setPosition(item.position)} className={`size-10 rounded-lg border text-sm font-bold ${position===item.position?"border-blue-700 bg-blue-700 text-white":answers[item.position]?"border-blue-200 bg-blue-50 text-blue-800":"border-slate-200 text-slate-700"}`}>{item.position}</button>)}
        </nav>
        <div className="mt-5 border-t border-slate-200 pt-4">
          {remaining===0 && <p className="mb-3 text-sm text-slate-700">Time is up. Your saved answers are ready to submit.</p>}
          {confirmSubmit && remaining!==0 && <p className="mb-3 text-sm text-slate-700">Submit now? You won’t be able to change your answers.</p>}
          <button type="button" disabled={pending} onClick={()=>confirmSubmit||remaining===0?void finish():setConfirmSubmit(true)}
            className="min-h-11 rounded-xl bg-ink px-4 text-sm font-bold text-white disabled:opacity-50">{confirmSubmit||remaining===0?"Confirm submission":"Submit test"}</button>
          {confirmSubmit && remaining!==0 && <button type="button" disabled={pending} onClick={()=>setConfirmSubmit(false)} className="min-h-11 px-4 text-sm font-semibold">Keep practising</button>}
        </div>
      </section>}
    </div>
  </main>;
}

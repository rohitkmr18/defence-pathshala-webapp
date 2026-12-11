"use client";

import Link from "next/link";
import MathText from "@/components/common/MathText";
import { useEffect, useState } from "react";

const letters = ["A", "B", "C", "D"] as const;
type Letter = typeof letters[number];
type Question = { id: string; position: number; stem: string; options: Record<Letter, string>; visualAlt?: string | null; passage?: string | null };
type Player = { attemptId: string; runId: string; runNumber: number; count: number; exam: string; subject: string; topic: string;
  expiresAt: string; serverTime: string; submittedAt: string | null; selected: Record<string, Letter>; questions: Question[] };
type Result = { score: number; correct: number; incorrect: number; unanswered: number; total: number;
  review: { position: number; stem: string; selected: Letter | null; correct: Letter; correctText: string; explanation: string | null; subtopic: string }[] };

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

export default function SectionalPlayer({ attemptId }: { attemptId: string }) {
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
        const marked = value.submittedAt ? await get<Result>("result="+encodeURIComponent(value.runId),controller.signal) : null;
        if (!controller.signal.aborted) { setAttempt(value); setAnswers(value.selected); setResult(marked); }
      })
      .catch(e => { if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Could not open this attempt."); });
    return () => controller.abort();
  }, [attemptId]);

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
      {result && <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7" aria-labelledby="sectional-result">
        <h2 id="sectional-result" className="text-xl font-black">Your analysis</h2>
        <p className="mt-3 text-3xl font-black tabular-nums">{Number(result.score.toFixed(2))} marks</p>
        <p className="mt-1 text-sm text-slate-700">{result.correct} correct · {result.incorrect} incorrect · {result.unanswered} unanswered</p>
        <div className="mt-5 divide-y divide-slate-200">
          {result.review.map(row=><details key={row.position} className="py-3">
            <summary className="cursor-pointer text-sm font-bold">Question {row.position} · {row.selected===row.correct?"Correct":row.selected?"Incorrect":"Unanswered"}{row.subtopic?" · "+row.subtopic:""}</summary>
            <p className="mt-2 whitespace-pre-line text-sm"><MathText text={row.stem} /></p>
            <p className="mt-2 text-sm">Your choice: {row.selected??"Not answered"} · Correct: {row.correct}. <MathText text={row.correctText} /></p>
            {row.explanation && <p className="mt-2 whitespace-pre-line text-sm text-slate-700"><MathText text={row.explanation} /></p>}
          </details>)}
        </div>
        <button type="button" onClick={()=>void finish(true)} disabled={pending} className="mt-5 min-h-11 rounded-xl border border-slate-300 px-4 text-sm font-bold disabled:opacity-50">Retake this set · no coins</button>
      </section>}
      {attempt && !attempt.submittedAt && q && <section className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
        <p className="text-sm font-bold text-slate-600">Question {position} of {attempt.count} · {Object.keys(answers).length} answered</p>
        <fieldset className="mt-4 space-y-2" disabled={pending||remaining===0||remaining===null}>
          <legend className="mb-2 whitespace-pre-line text-lg font-bold"><MathText text={q.stem} /></legend>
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
            <input type="radio" name={"answer-"+position} className="size-4 accent-blue-700" checked={answers[position]===letter} onChange={()=>void save(letter)} />
            <span className="whitespace-pre-line"><strong>{letter}.</strong> <MathText text={q.options[letter]} /></span>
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

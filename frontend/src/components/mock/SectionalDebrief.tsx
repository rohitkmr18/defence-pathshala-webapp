"use client";

import Link from "@/components/common/AppLink";
import { useState } from "react";
import { ArrowDown, ArrowUpRight, Check, ChevronDown, CircleMinus, Crosshair, ListChecks, RotateCcw, TrendingDown, X } from "lucide-react";
import MathText from "@/components/common/MathText";
import { ContextualFullOffer } from "./ContextualMockOffers";
import SectionalDiagram from "./SectionalDiagram";
import SectionalQuestionText from "./SectionalQuestionText";

type Letter = "A" | "B" | "C" | "D";
type ReviewRow = { position: number; stem: string; selected: Letter | null; correct: Letter; correctText: string; explanation: string | null; subtopic: string };
export type SectionalResult = { score: number; correct: number; incorrect: number; unanswered: number; total: number; review: ReviewRow[] };
const filterLabels = { all:"All", incorrect:"Incorrect", unanswered:"Skipped", correct:"Correct" } as const;
type Filter = keyof typeof filterLabels;
const filterOrder: Filter[] = ["all","incorrect","unanswered","correct"];
const statuses = {
  correct: { label: "Correct", icon: Check, tag: "bg-emerald-50 text-emerald-900", bar: "bg-emerald-500" },
  incorrect: { label: "Incorrect", icon: X, tag: "bg-rose-50 text-rose-900", bar: "bg-rose-500" },
  unanswered: { label: "Skipped", icon: CircleMinus, tag: "bg-slate-100 text-slate-700", bar: "bg-slate-400" },
};
const outcomes = ["correct","incorrect","unanswered"] as const;
const statusOf = (row: ReviewRow) => row.selected === null ? "unanswered" : row.selected === row.correct ? "correct" : "incorrect";
const marks = (n: number) => Number(n.toFixed(2));
const pct = (n: number, total: number) => total > 0 ? Math.round(100*n/total) : 0;

export default function SectionalDebrief({result, marking, attemptId, questions, pending, onRetake}: {
  result:SectionalResult;
  marking: {correctPoints?:number;wrongPoints?:number;pointsDivisor?:number;exam?:string;subject?:string};
  attemptId:string;
  questions: {position:number;options:Record<Letter,string>;visualAlt?:string|null;passage?:string|null}[];
  pending:boolean;
  onRetake?:()=>void;
}) {
  const [filter,setFilter] = useState<Filter>("all");
  const [topicFilter,setTopicFilter] = useState("");
  const attempted = result.correct + result.incorrect;
  const divisor = marking.pointsDivisor ?? 0;
  const maxMarks = divisor > 0 && typeof marking.correctPoints === "number" ? marks(result.total*marking.correctPoints/divisor) : null;
  const penalty = divisor > 0 && typeof marking.wrongPoints === "number" ? marks(result.incorrect*marking.wrongPoints/divisor) : null;
  const questionsByPosition = new Map(questions.map(q=>[q.position,q]));
  const grouped = new Map<string,{ name:string; total:number; correct:number; wrong:number; skipped:number }>();
  for (const row of result.review) {
    const name = row.subtopic?.trim() || "General practice";
    const group = grouped.get(name) ?? {name,total:0,correct:0,wrong:0,skipped:0};
    group.total++;
    if (statusOf(row) === "correct") group.correct++;
    else if (statusOf(row) === "incorrect") group.wrong++;
    else group.skipped++;
    grouped.set(name,group);
  }
  const topics = [...grouped.values()].sort((a,b)=>b.wrong-a.wrong || b.skipped-a.skipped || a.name.localeCompare(b.name));
  const focus = topics.filter(topic=>topic.wrong>0).slice(0,3);
  const visible = result.review.filter(row=>(filter==="all" || statusOf(row)===filter) && (!topicFilter || (row.subtopic?.trim() || "General practice")===topicFilter));
  function applyTopic(name:string) { setFilter("all"); setTopicFilter(name); }

  return <section aria-labelledby="sectional-result" className="min-w-0 space-y-4">
    <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white sm:p-7">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#304166_0%,transparent_65%)]" />
      <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">Debrief · Attempt submitted</p>
      <h2 id="sectional-result" className="mt-2 text-2xl font-black tracking-tight">Your analysis</h2>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-5xl font-black leading-none tabular-nums tracking-tight">{marks(result.score)} <span className="text-lg font-bold tracking-normal text-slate-300">{maxMarks === null ? "marks" : "/ "+maxMarks+" marks"}</span></p>
          <p className="mt-2 text-sm text-slate-300">Net score after negative marking where applicable</p>
        </div>
        <a href="#sectional-review" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-bold text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brass">
          Review questions <ArrowDown className="size-4" aria-hidden />
        </a>
      </div>
      <div aria-hidden className="mt-5 flex h-2 overflow-hidden rounded-full bg-white/15">
        {outcomes.map(k=>result[k]>0 && <span key={k} className={statuses[k].bar} style={{flex:result[k]}} />)}
      </div>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-300 sm:text-sm">
        {outcomes.map(k=>{const {icon:Icon,label}=statuses[k];return <div key={k} className="flex min-w-0 flex-wrap items-center gap-x-1.5">
          <Icon className="size-3.5 shrink-0" aria-hidden /><dt>{label}</dt><dd className="font-black tabular-nums text-white">{result[k]}</dd>
        </div>;})}
      </dl>
    </div>

    <div className={`grid min-w-0 grid-cols-2 gap-3 ${penalty === null ? "" : "sm:grid-cols-3"}`}>
      <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 text-ink shadow-sm sm:p-5">
        <div className="flex items-center gap-2"><Crosshair className="size-4 shrink-0 text-blue-700" aria-hidden /><h3 className="text-sm font-bold">Accuracy</h3></div>
        <p className="mt-2 text-2xl font-black tabular-nums">{attempted ? pct(result.correct,attempted)+"%" : "—"}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{attempted ? result.correct+" right of "+attempted+" attempted" : "No answers attempted"}</p>
      </article>
      <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 text-ink shadow-sm sm:p-5">
        <div className="flex items-center gap-2"><ListChecks className="size-4 shrink-0 text-blue-700" aria-hidden /><h3 className="text-sm font-bold">Coverage</h3></div>
        <p className="mt-2 text-2xl font-black tabular-nums">{pct(attempted,result.total)}%</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{attempted} of {result.total} answered</p>
      </article>
      {penalty !== null && <article className="col-span-2 min-w-0 rounded-2xl border border-slate-200 bg-white p-3.5 text-ink shadow-sm sm:col-span-1 sm:p-5">
        <div className="flex items-center gap-2"><TrendingDown className="size-4 shrink-0 text-rose-700" aria-hidden /><h3 className="text-sm font-bold">Marks lost</h3></div>
        <p className="mt-2 text-2xl font-black tabular-nums">{penalty}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{marking.wrongPoints === 0 ? "No negative marking for this paper" : "Deducted for incorrect answers"}</p>
      </article>}
    </div>

    <section aria-labelledby="sectional-priority" className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 text-ink sm:p-5">
      <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-amber-900">Your next revision</p>
      <h3 id="sectional-priority" className="mt-1 text-lg font-black">What to work on next</h3>
      {focus.length ? <>
        <p className="mt-1 text-sm text-slate-700">Start with the topics where you missed the most answers in this attempt.</p>
        <ul className="mt-3 space-y-2">{focus.map(topic=><li key={topic.name}>
          <a href="#sectional-review" onClick={()=>applyTopic(topic.name)} className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-amber-200 bg-white px-3 py-2 text-sm font-bold hover:bg-amber-50">
            <span className="min-w-0 [overflow-wrap:anywhere]">{topic.name}<span className="block text-xs font-medium text-slate-600">{topic.wrong} incorrect · {topic.total} seen</span></span>
            <ArrowUpRight className="size-4 shrink-0 text-amber-900" aria-hidden />
          </a>
        </li>)}</ul>
      </> : <p className="mt-1 text-sm text-slate-700">{result.unanswered ? "No attempted answers were marked wrong. Review the skipped questions to see what you left open." : "You got every question right in this attempt. Review the explanations to confirm your reasoning."}</p>}
    </section>

    <details className="rounded-2xl border border-slate-200 bg-white p-4 text-ink sm:p-5">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 font-extrabold [&::-webkit-details-marker]:hidden">
        Topic breakdown <ChevronDown className="size-4 shrink-0 text-slate-600" aria-hidden />
      </summary>
      <ul className="mt-2 divide-y divide-slate-100">
        {topics.map(topic=><li key={topic.name} className="py-2">
          <a href="#sectional-review" onClick={()=>applyTopic(topic.name)} className="flex min-h-10 flex-wrap items-center justify-between gap-x-2 text-sm hover:underline">
            <span className="min-w-0 font-bold [overflow-wrap:anywhere]">{topic.name}</span><span className="text-xs tabular-nums text-slate-600">{topic.correct} right · {topic.wrong} wrong · {topic.skipped} skipped</span>
          </a>
        </li>)}
      </ul>
    </details>

    {marking.exam && marking.subject && typeof onRetake === "function" && <ContextualFullOffer exam={marking.exam} subject={marking.subject} />}

    <section id="sectional-review" aria-labelledby="sectional-review-title" className="scroll-mt-24 rounded-3xl border border-slate-200 bg-white p-4 text-ink sm:p-6">
      <h3 id="sectional-review-title" className="text-xl font-black">Question review</h3>
      <p className="mt-1 text-sm text-slate-600">Open a question to compare your answer with the explanation.</p>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Filter questions">
        {filterOrder.map(key=><button key={key} type="button" aria-pressed={filter===key} onClick={()=>setFilter(key)}
          className={`min-h-11 rounded-full border px-3 text-xs font-bold ${filter===key ? "border-ink bg-ink text-white" : "border-slate-200 text-slate-700 hover:bg-slate-100"}`}>{filterLabels[key]} <span className="ml-0.5 tabular-nums">{key==="all" ? result.total : result[key]}</span></button>)}
      </div>
      {topicFilter && <button type="button" className="mt-2 min-h-11 rounded-lg px-2 text-left text-sm font-bold text-blue-800 hover:underline" onClick={()=>setTopicFilter("")}>{topicFilter} · Clear topic filter</button>}
      <p className="sr-only" role="status">{visible.length} questions shown</p>
      <div className="mt-4 space-y-2">
        {!visible.length && <p className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700">No questions match this filter.</p>}
        {visible.map(row=>{const detail = statuses[statusOf(row)];const Icon=detail.icon;const question=questionsByPosition.get(row.position);const chosen=row.selected ? question?.options[row.selected] : null;return <details key={row.position} className="group min-w-0 rounded-xl border border-slate-200">
          <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-3 py-2 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 flex-1"><span className="block text-sm font-black">Question {row.position}</span>{row.subtopic && <span className="block text-xs leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{row.subtopic}</span>}</span>
            <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${detail.tag}`}><Icon className="size-3" aria-hidden />{detail.label}</span>
            <ChevronDown className="size-4 shrink-0 text-slate-600 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="border-t border-slate-100 px-3 py-3">
            <SectionalQuestionText text={row.stem} className="text-sm" />
            {question?.passage && <details className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3">
              <summary className="cursor-pointer text-sm font-semibold">Read the passage</summary>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere]">{question.passage}</p>
            </details>}
            {question?.visualAlt && <SectionalDiagram attemptId={attemptId} position={row.position} alt={question.visualAlt} />}
            <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <p className="min-w-0 overflow-x-auto rounded-lg bg-slate-50 px-3 py-2 [overflow-wrap:anywhere]"><span className="block text-xs font-bold text-slate-700">Your choice</span>{row.selected ? <><strong>{row.selected}.</strong>{chosen ? <> <MathText text={chosen} /></> : null}</> : "Not answered"}</p>
              <p className="min-w-0 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-950 [overflow-wrap:anywhere]"><span className="block text-xs font-bold">Correct answer</span><strong>{row.correct}.</strong> <MathText text={row.correctText} /></p>
            </div>
            {row.explanation && <div className="mt-3"><p className="text-xs font-extrabold uppercase tracking-wide text-slate-600">Why this is correct</p><p className="mt-1 min-w-0 overflow-x-auto whitespace-pre-line text-sm leading-relaxed text-slate-700 [overflow-wrap:anywhere]"><MathText text={row.explanation} /></p></div>}
          </div>
        </details>;})}
      </div>
      <div className="mt-5 flex flex-wrap gap-2">{onRetake && <button type="button" onClick={onRetake} disabled={pending} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 px-4 text-sm font-bold hover:bg-slate-50 disabled:opacity-50"><RotateCcw className="size-4" aria-hidden />Retake this set · no coins</button>}<Link href="/mock-tests?mode=sectional" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-700">Practise another area <ArrowUpRight className="size-4" aria-hidden /></Link></div>
    </section>
  </section>;
}

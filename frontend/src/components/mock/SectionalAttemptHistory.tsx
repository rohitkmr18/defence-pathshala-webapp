"use client";

import Link from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import { BarChart3, ChevronDown, Clock3, History, Play, RotateCcw } from "lucide-react";
import { useRef, useState } from "react";

export type SectionalHistoryEntry = { attemptId:string;exam:string;subject:string;topic:string;count:number;completed:boolean;createdAt?:string };
const hrefFor = (id:string) => "/mock-tests/sectional/" + encodeURIComponent(id);
const primary = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ink px-3 text-xs font-extrabold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-blue-700";
const secondary = "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 text-xs font-extrabold text-ink hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-700";
const dateLabel = (date?:string) => {
  const value = date ? Date.parse(date) : NaN;
  return Number.isFinite(value) ? new Intl.DateTimeFormat("en-IN",{day:"numeric",month:"short",year:"numeric",timeZone:"Asia/Kolkata"}).format(value) : "";
};
const nameOf = (entry:SectionalHistoryEntry) => entry.topic && entry.topic!==entry.subject ? entry.topic : entry.subject;

export default function SectionalAttemptHistory({attempts}: {attempts:SectionalHistoryEntry[]}) {
  const router = useRouter();
  const [confirm,setConfirm] = useState<string | null>(null);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const pending = useRef(false);
  const completed = attempts.filter(entry=>entry.completed);
  const inProgress = attempts.filter(entry=>!entry.completed);

  async function retake(entry:SectionalHistoryEntry) {
    if (pending.current) return;
    pending.current=true;setBusy(true);setNotice("");
    try {
      const get = await fetch("/api/sectionals?attempt="+encodeURIComponent(entry.attemptId),{cache:"no-store"});
      const run = await get.json() as {runId?:string;submittedAt?:string | null};
      if (!get.ok || !run.runId) throw new Error("Attempt unavailable");
      // A retake opened from another tab is resumed, never replaced.
      if (run.submittedAt) {
        const response = await fetch("/api/sectionals",{method:"PATCH",headers:{"Content-Type":"application/json"},
          body:JSON.stringify({action:"retake",attemptId:entry.attemptId,runId:run.runId})});
        const reply = await response.json() as {status?:string};
        if (!response.ok || !["restarted","resumed"].includes(reply.status ?? "")) throw new Error("Retake unavailable");
      }
      router.push(hrefFor(entry.attemptId));
    } catch {setNotice("Couldn’t open your retake. Try again.");pending.current=false;setBusy(false);}
  }

  return <section className="min-w-0 space-y-3" aria-label="Sectional attempts">
    {inProgress.length > 0 && <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-3.5 sm:p-4">
      <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wide text-blue-950"><Clock3 aria-hidden className="size-4" /> Continue practising</p>
      <ul className="mt-2 divide-y divide-blue-100">{inProgress.map(entry=><li key={entry.attemptId} className="flex flex-wrap items-center justify-between gap-2 py-2">
        <div className="min-w-0"><p className="text-sm font-extrabold text-ink [overflow-wrap:anywhere]">{nameOf(entry)}</p><p className="text-xs text-slate-600">{entry.exam} · {entry.count} questions</p></div>
        <Link className={primary} href={hrefFor(entry.attemptId)}><Play aria-hidden className="size-3.5" /> Resume test</Link>
      </li>)}</ul>
    </div>}
    {completed.length>0 && <details className="group rounded-2xl border border-slate-200 bg-white shadow-sm">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-2xl p-3.5 focus-visible:outline-2 focus-visible:outline-blue-700 sm:p-4 [&::-webkit-details-marker]:hidden">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-950"><History aria-hidden className="size-4" /></span>
        <span className="min-w-0 flex-1"><span className="block text-sm font-black text-ink">Previous attempts</span><span className="block text-xs text-slate-600">{completed.length} completed {completed.length===1?"test":"tests"} · Review or retake</span></span>
        <ChevronDown aria-hidden className="size-4 shrink-0 text-slate-600 group-open:rotate-180" />
      </summary>
      <ul className="grid min-w-0 gap-2 border-t border-slate-100 p-3 sm:p-4">
        {completed.map(entry=>{
          const title=nameOf(entry), date=dateLabel(entry.createdAt);
          return <li key={entry.attemptId} className="min-w-0 rounded-xl border border-slate-200 bg-slate-50/75 px-3 py-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0"><p className="text-sm font-extrabold text-ink [overflow-wrap:anywhere]">{title}</p>
                <p className="text-xs leading-relaxed text-slate-600">{entry.exam} · {entry.count} questions{date ? " · "+date : ""}</p></div>
              <div className="flex flex-wrap gap-2">
                <Link href={hrefFor(entry.attemptId)} aria-label={"See analysis: "+title} className={primary}><BarChart3 aria-hidden className="size-4" /> See analysis</Link>
                <button type="button" aria-label={"Retake: "+title} aria-expanded={confirm===entry.attemptId} disabled={busy}
                  onClick={()=>{setNotice("");setConfirm(confirm===entry.attemptId?null:entry.attemptId);}} className={secondary}><RotateCcw aria-hidden className="size-4" /> Retake</button>
              </div>
            </div>
            {confirm===entry.attemptId && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p className="w-full text-xs font-semibold text-amber-950">Start a fresh timed attempt with the same questions. No coins are charged.</p>
              <button type="button" disabled={busy} className={primary} onClick={()=>void retake(entry)}>{busy?"Opening test…":"Start free retake"}</button>
              <button type="button" disabled={busy} className={secondary} onClick={()=>setConfirm(null)}>Cancel</button>
              {notice && <p role="alert" className="w-full text-xs font-semibold text-rose-800">{notice}</p>}
            </div>}
          </li>;
        })}
      </ul>
    </details>}
  </section>;
}

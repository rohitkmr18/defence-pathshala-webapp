import { Clock, Flag, TrendingUp } from "lucide-react";
import { sampleAttemptFor } from "./sampleAttempt";

/** Small coded replicas of real product screens, used by the DP Loop section. */

export function IntelVignette() {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {["Polity", "Fundamental Rights", "Recurring topic", "Medium"].map((t, i) => (
          <span key={t} className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${i === 2 ? "bg-brass/15 text-[#8a6d10] ring-1 ring-brass/40" : "bg-blue-50 text-blue-700 ring-1 ring-blue-100"}`}>{t}</span>
        ))}
      </div>
      <p className="text-sm font-semibold leading-relaxed text-slate-800">Which of the following writs can be issued against a private individual as well as the State?</p>
      <ol className="space-y-1.5 text-[13px]">
        {["Mandamus", "Habeas Corpus", "Certiorari", "Quo Warranto"].map((o, i) => (
          <li key={o} className={`flex items-center gap-2 rounded-lg border px-3 py-2 ${i === 1 ? "border-emerald-300 bg-emerald-50 font-semibold text-emerald-800" : "border-slate-200 text-slate-600"}`}>
            <span className="font-mono text-[10px] text-slate-400">{"abcd"[i]}</span>{o}
          </li>
        ))}
      </ol>
      <p className="dp-description rounded-lg bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600"><strong className="text-slate-800">Why it matters:</strong> writ jurisdiction is a recurring Polity theme, so learn the five writs as a set.</p>
    </div>
  );
}

export function DrillVignette() {
  const states = "ccwcsccccwcsccwcccscccwccsccccwc".split("");
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl bg-ink px-3 py-2.5 text-white">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">CDS GK · Q 47 / 120</span>
        <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold tabular-nums text-brass-soft"><Clock className="h-3.5 w-3.5" aria-hidden />01:12:38</span>
      </div>
      <div className="grid grid-cols-8 gap-1.5">
        {states.map((s, i) => (
          <span key={i} className={`flex h-7 items-center justify-center rounded-md text-[10px] font-bold ${i === 14 ? "bg-blue-600 text-white ring-2 ring-blue-300" : s === "s" ? "bg-amber-100 text-amber-700" : "bg-slate-200/70 text-slate-600"}`}>{i + 33}</span>
        ))}
      </div>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs">
        <span className="font-semibold text-slate-600">Marking</span>
        <span className="font-mono font-bold"><span className="text-emerald-600">+0.83</span> <span className="text-slate-300">/</span> <span className="text-rose-600">−0.28</span></span>
      </div>
      <p className="flex items-center gap-1.5 text-xs text-slate-500"><Flag className="h-3.5 w-3.5 text-amber-500" aria-hidden />Mark for review, resume on any device, auto-submit at 2:00:00.</p>
    </div>
  );
}

export function DebriefVignette() {
  const a = sampleAttemptFor("cds");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-slate-50 p-2"><p className="text-lg font-black tabular-nums text-ink">{a.score.toFixed(2)}</p><p className="text-[10px] font-semibold uppercase text-slate-500">Score</p></div>
        <div className="rounded-xl bg-slate-50 p-2"><p className="text-lg font-black tabular-nums text-ink">{a.accuracy.toFixed(0)}%</p><p className="text-[10px] font-semibold uppercase text-slate-500">Accuracy</p></div>
        <div className="rounded-xl bg-rose-50 p-2"><p className="text-lg font-black tabular-nums text-rose-700">−{a.negatives.toFixed(2)}</p><p className="text-[10px] font-semibold uppercase text-rose-600">Negatives</p></div>
      </div>
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]">
        {a.map.map((q, i) => (
          <span key={i} className={`aspect-square rounded-[3px] ${q.outcome === "correct" ? "bg-emerald-400" : q.outcome === "wrong" ? "bg-rose-400" : "bg-slate-200"}`} />
        ))}
      </div>
      <div className="flex gap-3 text-[11px] font-semibold text-slate-500">
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-emerald-400" />Correct {a.correct}</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-rose-400" />Wrong {a.wrong}</span>
        <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-slate-200" />Skipped {a.skipped}</span>
      </div>
    </div>
  );
}

export function CommandVignette() {
  const a = sampleAttemptFor("cds");
  const weak = [...a.subjects].sort((x, y) => x.accuracy - y.accuracy).slice(0, 3);
  const trend = [48.6, 51.2, 50.1, 54.9, 58.89];
  const pts = trend.map((v, i) => `${(i / (trend.length - 1)) * 200},${60 - ((v - 45) / 16) * 56}`).join(" ");
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-ink p-3 text-white">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-brass-soft">Next action</p>
        <p className="mt-0.5 text-sm font-bold">{a.nextTopic}</p>
      </div>
      <div className="rounded-xl border border-slate-200 p-3">
        <p className="flex items-center justify-between text-xs font-bold text-slate-700">Mock score trend <span className="inline-flex items-center gap-1 text-emerald-600"><TrendingUp className="h-3.5 w-3.5" aria-hidden />+10.29</span></p>
        <svg viewBox="0 0 200 64" className="mt-2 h-14 w-full" aria-hidden>
          <polyline points={pts} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="200" cy={60 - ((58.89 - 45) / 16) * 56} r="4" fill="#c9a227" />
        </svg>
      </div>
      <div className="rounded-xl border border-slate-200 p-3">
        <p className="text-xs font-bold text-slate-700">Recurring weak areas</p>
        <ul className="mt-2 space-y-1.5">
          {weak.map((s) => (
            <li key={s.subject} className="flex items-center justify-between text-xs"><span className="text-slate-600">{s.subject}</span><span className="font-bold tabular-nums text-amber-600">{s.accuracy.toFixed(0)}%</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}

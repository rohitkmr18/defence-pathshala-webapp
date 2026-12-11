"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BarChart3, CheckCircle2, CircleDashed, Clock, LogIn, PlayCircle, RotateCcw } from "lucide-react";
import { useMockAttempts, type MockAttempt } from "@/lib/mock/attempts";
import { mockCatalogueHref, mockSessionHref, type MockPaperId } from "@/lib/mock/papers";
import { useRememberedExamMode } from "@/lib/learner-mode";
import { authUrl } from "@/lib/auth-redirect";
import { hasMockAccess, useWalletSnapshot } from "@/lib/wallet/client";

export type HubMock = {
  id: string;
  title: string;
  questions: number;
  durationSeconds: number;
  maxMarks: number;
  coinPrice?: number;
  exam: "CDS" | "CAPF" | "AFCAT" | "NDA";
  draftHref?: string;
  /** DP engine paper, absent for AFCAT. */
  paper?: MockPaperId;
};

type AfcatAttempt = { sessionId: string; testId?: string; score: number | null; maxMarks: number; completedAt: string | null };
type AfcatData = { attempts: AfcatAttempt[]; inProgress: { sessionId: string; testId?: string } | null };

type TileStatus = {
  inProgressHref: string | null;
  completed: number;
  last: { score: number; max: number; href: string } | null;
  best: number | null;
};

const EXAMS = ["CDS", "CAPF", "AFCAT", "NDA"] as const;
type Filter = "all" | (typeof EXAMS)[number];

const hours = (s: number) => (s % 3600 === 0 ? `${s / 3600} hour${s === 3600 ? "" : "s"}` : `${Math.round(s / 60)} min`);
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/** One list of every published mock with the learner's status; each tile opens the mock's own page to start. */
export default function MocksHub({ mocks }: { mocks: HubMock[] }) {
  const mode = useRememberedExamMode();
  const available = EXAMS.filter((e) => mocks.some((m) => m.exam === e));
  const [filter, setFilter] = useState<Filter | null>(null);
  const wallet = useWalletSnapshot(mocks.some((mock) => Boolean(mock.coinPrice)));
  const active: Filter = filter ?? (mode === "afcat" && available.includes("AFCAT") ? "AFCAT" : "all");

  const { attempts } = useMockAttempts(true);
  const [afcat, setAfcat] = useState<{ data: AfcatData | null; guest: boolean } | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/afcat/dashboard", { cache: "no-store" })
      .then(async (r) => {
        if (!alive) return;
        if (r.status === 401) return setAfcat({ data: null, guest: true });
        setAfcat({ data: r.ok ? ((await r.json()) as AfcatData) : null, guest: false });
      })
      .catch(() => alive && setAfcat({ data: null, guest: false }));
    return () => { alive = false; };
  }, []);

  const loading = attempts === null || afcat === null;
  const guest = afcat?.guest === true;
  const statusById = useMemo(() => buildStatus(mocks, attempts ?? [], afcat?.data ?? null), [mocks, attempts, afcat]);
  const shown = mocks.filter((m) => active === "all" || m.exam === active);
  const taken = shown.filter((m) => (statusById.get(m.id)?.completed ?? 0) > 0).length;
  const open = shown.filter((m) => statusById.get(m.id)?.inProgressHref).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-black text-slate-900">
            {!loading && !guest
              ? <>{taken} of {shown.length} mocks taken{open ? <span className="text-amber-700"> · {open} in progress</span> : null}</>
              : <>{shown.length} full-length mock{shown.length === 1 ? "" : "s"}</>}
          </p>
          {guest ? (
            <Link href={authUrl("/auth/login", "/mock-tests")} className="mt-0.5 inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline">
              <LogIn className="h-3.5 w-3.5" /> Sign in to save scores and resume mocks
            </Link>
          ) : (
            <p className="mt-0.5 text-xs text-slate-500">Timed, exam-pattern marking, full analysis after you submit.</p>
          )}
        </div>
        {available.length > 1 && (
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Exam">
            {(["all", ...available] as Filter[]).map((e) => (
              <button key={e} type="button" aria-pressed={active === e} onClick={() => setFilter(e)}
                className={`min-h-9 rounded-full border px-3.5 py-1.5 text-xs font-bold transition ${active === e ? "border-ink bg-ink text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"}`}>
                {e === "all" ? "All exams" : e}
              </button>
            ))}
          </div>
        )}
      </div>

      {EXAMS.filter((e) => active === "all" || e === active).map((exam) => {
        const list = shown.filter((m) => m.exam === exam);
        if (!list.length) return null;
        return (
          <section key={exam} aria-labelledby={`mocks-${exam}`}>
            <div className="mb-2.5 flex items-end justify-between gap-3">
              <h2 id={`mocks-${exam}`} className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-slate-500">{exam === "CAPF" ? "CAPF (AC)" : exam}</h2>
              {exam === "AFCAT" && !guest && (afcat?.data?.attempts.length ?? 0) > 0 && (
                <Link href="/afcat/dashboard" className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 hover:underline">
                  <BarChart3 className="h-3.5 w-3.5" /> Section accuracy &amp; trends <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((m) => {
                const engine = m.paper ? "mock" : "afcat";
                const access = wallet?.products.find((p) => p.engine === engine && p.test_id === m.id)?.access;
                return <MockTile key={m.id} mock={m} status={statusById.get(m.id)} access={access} loading={loading} tracked={!loading && !guest} />;
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function startHref(m: HubMock) {
  return m.paper ? mockCatalogueHref(m.paper, m.id) : `/afcat/lab?testId=${encodeURIComponent(m.id)}`;
}

function buildStatus(mocks: HubMock[], dp: MockAttempt[], afcat: AfcatData | null) {
  const map = new Map<string, TileStatus>();
  const entry = (id: string) => {
    if (!map.has(id)) map.set(id, { inProgressHref: null, completed: 0, last: null, best: null });
    return map.get(id)!;
  };
  const byDate = (a: string | null | undefined, b: string | null | undefined) => Date.parse(a || "") - Date.parse(b || "");
  for (const a of [...dp].sort((x, y) => byDate(x.result?.completedAt ?? x.startedAt, y.result?.completedAt ?? y.startedAt))) {
    const e = entry(a.testId);
    const href = mockSessionHref(a.paperId, a.sessionId);
    if (a.result) {
      e.completed += 1;
      e.last = { score: a.result.score, max: a.result.maxMarks, href };
      e.best = e.best === null ? a.result.score : Math.max(e.best, a.result.score);
    } else if (a.status === "IN_PROGRESS" && !a.expired) {
      e.inProgressHref = href;
    }
  }
  if (afcat) {
    for (const a of [...afcat.attempts].sort((x, y) => byDate(x.completedAt, y.completedAt))) {
      if (!a.testId || a.score === null) continue;
      const e = entry(a.testId);
      e.completed += 1;
      e.last = { score: a.score, max: a.maxMarks, href: `/afcat/lab?session=${encodeURIComponent(a.sessionId)}` };
      e.best = e.best === null ? a.score : Math.max(e.best, a.score);
    }
    if (afcat.inProgress?.testId) entry(afcat.inProgress.testId).inProgressHref = `/afcat/lab?session=${encodeURIComponent(afcat.inProgress.sessionId)}`;
  }
  // Keep only ids that are on the hub.
  const ids = new Set(mocks.map((m) => m.id));
  for (const id of [...map.keys()]) if (!ids.has(id)) map.delete(id);
  return map;
}

function MockTile({ mock, status, access, loading, tracked }: { mock: HubMock; status?: TileStatus; access?: string; loading: boolean; tracked: boolean }) {
  const completed = status?.completed ?? 0;
  const resume = status?.inProgressHref;
  const button = "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-bold transition";
  const primary = `${button} bg-ink text-white hover:bg-slate-800`;
  const secondary = `${button} border border-slate-200 text-slate-800 hover:bg-slate-50`;

  return (
    <li className={`flex flex-col rounded-2xl border bg-white p-4 shadow-[0_6px_20px_rgba(15,23,42,0.04)] ${resume ? "border-amber-300" : completed ? "border-emerald-200" : "border-slate-200"}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="min-w-0 font-black leading-snug text-slate-900">{mock.title}</p>
        {loading ? (
          <span className="h-5 w-16 shrink-0 animate-pulse rounded-full bg-slate-100" aria-hidden />
        ) : resume ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800"><Clock className="h-3 w-3" aria-hidden />In progress</span>
        ) : completed ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800"><CheckCircle2 className="h-3 w-3" aria-hidden />Done{completed > 1 ? ` ×${completed}` : ""}</span>
        ) : tracked ? (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500"><CircleDashed className="h-3 w-3" aria-hidden />Not started</span>
        ) : null}
      </div>
      <p className="mt-1 text-xs text-slate-500">{mock.questions} questions · {hours(mock.durationSeconds)} · {mock.maxMarks} marks</p>
      {mock.coinPrice ? (
        hasMockAccess(access) ? <p className="mt-2 text-xs font-bold text-emerald-800">{access === "grandfathered" ? "Free retakes" : "Access included"}</p> :
          <p className="mt-2 text-xs font-bold text-amber-800">{mock.coinPrice} coins to unlock</p>
      ) : null}
      {status?.last && (
        <p className="mt-3 text-sm text-slate-700">
          Last score <span className="font-black text-slate-900">{fmt(status.last.score)}</span><span className="text-slate-400"> / {fmt(status.last.max)}</span>
          {completed > 1 && status.best !== null && <span className="text-xs text-slate-500"> · best {fmt(status.best)}</span>}
        </p>
      )}
      <div className="mt-auto flex gap-2 pt-4">
        {status?.last && (
          <Link href={status.last.href} className={resume ? secondary : primary}>See Analysis</Link>
        )}
        {mock.draftHref ? (
          <Link href={mock.draftHref} className={secondary}>Review draft</Link>
        ) : resume ? (
          <Link href={resume} className={primary}><PlayCircle className="h-4 w-4" />Resume</Link>
        ) : status?.last ? (
          <Link href={startHref(mock)} className={secondary}><RotateCcw className="h-4 w-4" />Retake</Link>
        ) : (
          <Link href={startHref(mock)} className={`${button} bg-brass text-ink hover:bg-brass-soft`}>{mock.coinPrice && access !== undefined && !hasMockAccess(access) ? "Unlock and start" : "Start mock"}</Link>
        )}
      </div>
    </li>
  );
}

"use client";

import { mockLanguageBadge, mockLanguageCoverage } from "@/lib/mock/mock-languages";
import { mockCatalogueOrdinal } from "@/lib/mock/cds-mock-order";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { PublicMockCatalogueTest } from "@/lib/public-mock-inventory";
import Link from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import {
  BarChart3, CheckCircle2, ClipboardCheck, Clock, FileCheck2, Gauge, Layers, LineChart, PlayCircle, RotateCcw, ShieldCheck, Timer, Trophy,
} from "lucide-react";
import { trackMockFunnel } from "@/lib/mock/funnel";
import { authUrl } from "@/lib/auth-redirect";
import SignInRequiredDialog from "@/components/auth/SignInRequiredDialog";
import { useMockAttempts, type MockAttempt } from "@/lib/mock/attempts";
import { DEFAULT_MOCK_PAPER, MOCK_PAPER_COPY, MOCK_PAPER_IDS, mockCatalogueHref, mockSessionHref, type MockPaperId } from "@/lib/mock/papers";
import { hasMockAccess, throwIfWalletRequired, useWalletSnapshot, startWithWallet } from "@/lib/wallet/client";
import { aboutRupees, cheapestPack } from "@/lib/wallet/rupee-hint";

type Test = PublicMockCatalogueTest;

async function api(url: string, init?: RequestInit) {
  const response = await fetch(url, { ...init, cache: "no-store", signal: AbortSignal.timeout(20000) });
  const data = await response.json();
  throwIfWalletRequired(response.status, data);
  if (!response.ok) throw new Error(data.error || "Request failed");
  return data;
}
/** "+0.83 / -0.28" derived from the test row, never hard-coded. */
export function markingLabel(t: Pick<Test, "correct_points" | "wrong_points" | "points_divisor">) {
  const f = (n: number) => (n / t.points_divisor).toFixed(2);
  return `+${f(t.correct_points)} / -${f(t.wrong_points)}`;
}

export default function MockCatalogue({ embedded = false, paper = DEFAULT_MOCK_PAPER, switchable = false, papers = MOCK_PAPER_IDS.filter(id=>id!=="cds-maths"&&id!=="nda-maths"&&id!=="nda-gat"), initialTests = null, sample, testId }: { initialTests?: Test[] | null; sample?: ReactNode; embedded?: boolean; paper?: MockPaperId; switchable?: boolean; papers?: readonly MockPaperId[]; testId?: string } = {}) {
  const router = useRouter();
  // Each practice tab shows one paper; `switchable` adds a paper switcher where one surface lists both.
  const [active, setActive] = useState<MockPaperId>(paper);
  const copy = MOCK_PAPER_COPY[active];
  const [tests, setTests] = useState<Test[]>(initialTests ?? []);
  const [coinPrices, setCoinPrices] = useState<Record<string, number> | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 30000); return () => window.clearInterval(t); }, []);
  const [loading, setLoading] = useState(initialTests === null);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [briefing, setBriefing] = useState<Test | null>(null);
  const focusedTest = testId ?? briefing?.id;
  const wallet = useWalletSnapshot(Object.values(coinPrices ?? {}).some((price) => price > 0), undefined,
    focusedTest ? { product: { engine: "mock", id: focusedTest } } : "owned");
  const [agreed, setAgreed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const startLock = useRef(false);
  const { attempts, guest } = useMockAttempts(true);

  useEffect(() => {
    let cancelled = false;
    api(`/api/mock/tests?paper=${active}${testId?`&testId=${encodeURIComponent(testId)}`:""}`)
      .then((x) => {
        if (cancelled) return;
        setTests(x.tests);
        setCoinPrices(x.coinPrices ?? null);
        trackMockFunnel("mock_catalogue_view", { count: x.tests.length, paper_id: active }, `catalogue:${active}`);
      })
      .catch((e) => {
        if (!cancelled && !(active === paper && initialTests?.length)) setError(e.message);
      })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [active, initialTests, paper, testId]);
  useEffect(() => { if (briefing) dialog.current?.showModal(); }, [briefing]);
  function choosePaper(id: MockPaperId) {
    if (id === active) return;
    setLoading(true); setError(""); setTests([]); setCoinPrices(null); setActive(id);
  }

  const byTest = useMemo(() => {
    const map = new Map<string, MockAttempt[]>();
    for (const a of (attempts ?? []).filter((x) => x.paperId === active)) map.set(a.testId, [...(map.get(a.testId) ?? []), a]);
    return map;
  }, [attempts, active]);
  const done = (attempts ?? []).filter((a) => a.paperId === active && a.result);
  const best = done.reduce<number | null>((b, a) => (b === null || a.result!.score > b ? a.result!.score : b), null);

  async function start(t: Test) {
    if (startLock.current) return;
    startLock.current = true;
    setStarting(t.id); setError(""); dialog.current?.close();
    try {
      const result = await startWithWallet(
        () => api("/api/mock/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ testId: t.id }) }),
        { engine: "mock", test_id: t.id, title: t.title, paper: active },
      );
      if (result.kind === "recharge") { router.push(result.href); return; }
      if (result.kind !== "started") return;
      const s = result.value;
      trackMockFunnel(s.resumed ? "mock_resume" : "mock_start", { test_code: t.code, paper_id: active }, `${s.resumed ? "resume" : "start"}:${s.sessionId}`);
      router.push(mockSessionHref(s.paperId ?? active, s.sessionId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to start test");
    } finally {
      startLock.current = false;
      setStarting(null);
    }
  }
  const primaryTest = testId ? tests.find((t) => t.id === testId) : tests[0];
  const primaryAttempts = primaryTest ? (byTest.get(primaryTest.id) ?? []) : [];
  const primaryLive = primaryAttempts.find((a) => a.status === "IN_PROGRESS" && !a.expired);
  const primaryFinished = primaryAttempts.filter((a) => a.result)
    .sort((a, b) => Date.parse(b.result!.completedAt) - Date.parse(a.result!.completedAt))[0];
  function chooseTest(t: Test) {
    if (guest) { router.push(authUrl("/auth/login", mockCatalogueHref(active, t.id))); return; }
    setAgreed(false); setBriefing(t);
  }
  function handleHeroStart() {
    if (!primaryTest || starting) return;
    if (primaryLive) void start(primaryTest);
    else chooseTest(primaryTest);
  }
  const requiresSignIn = /sign in required/i.test(error);
  const signInNext = embedded
    ? `/dashboard/practice?${active === "cds-english" ? "paper=english&" : ""}mode=full_paper&fp=dp${active === "capf-p1" ? "&mock=capf-p1" : ""}`
    : mockCatalogueHref(active, testId);
  const Shell = embedded ? "div" : "main";

  return (
    <Shell className={embedded ? "text-slate-900" : "min-h-screen bg-slate-50 text-slate-900"} style={embedded ? undefined : { overflowX: "clip" }}>
      <div className={embedded ? "space-y-6" : "mx-auto max-w-5xl space-y-6 px-4 py-4 sm:px-6 sm:py-6"}>
        {/* Hero */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#081b35] via-[#0b2547] to-[#123a6b] p-5 text-white shadow-xl sm:p-8">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl" />
          <div className="relative">
            {switchable && (
              <div role="tablist" aria-label="Choose paper" className="mb-4 inline-flex rounded-xl bg-white/10 p-1">
                {papers.map((id) => (
                  <button key={id} type="button" role="tab" aria-selected={active === id} onClick={() => choosePaper(id)}
                    className={`min-h-10 rounded-lg px-4 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${active === id ? "bg-white text-[#081b35]" : "text-blue-100 hover:bg-white/10"}`}>
                    {MOCK_PAPER_COPY[id].label}
                  </button>
                ))}
              </div>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-200">
              <ClipboardCheck className="h-3.5 w-3.5" />{copy.badge}
            </span>
            {embedded ? (
              <h2 className="mt-4 max-w-2xl text-2xl font-black leading-tight tracking-tight sm:text-4xl">{copy.headline}</h2>
            ) : (
              <h1 className="mt-4 max-w-2xl text-2xl font-black leading-tight tracking-tight sm:text-4xl">{copy.headline}</h1>
            )}
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-blue-100 sm:text-base">
              {copy.intro}
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2" aria-label="Mock specifications">
              {[[primaryTest ? String(primaryTest.expected_questions) : "–", "Questions"], [primaryTest ? String(Math.round(primaryTest.duration_seconds / 60)) : "–", "Minutes"], [primaryTest ? Number(primaryTest.max_marks).toFixed(0) : "–", "Marks"]].map(([value, label]) => (
                <div key={label} className="rounded-xl border border-white/10 bg-white/10 px-2 py-3 text-center">
                  <strong className="block text-xl font-black tabular-nums sm:text-2xl">{value}</strong>
                  <span className="text-[11px] font-semibold text-blue-100">{label}</span>
                </div>
              ))}
            </div>
            {primaryFinished && !primaryLive && <Link href={mockSessionHref(primaryFinished.paperId, primaryFinished.sessionId)} className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-500 px-5 font-bold text-white hover:bg-blue-400"><BarChart3 className="h-5 w-5" aria-hidden />See Analysis</Link>}
            <button type="button" disabled={loading || attempts === null || !primaryTest || starting !== null} onClick={handleHeroStart}
              className={`mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-extrabold text-white transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-64 ${primaryFinished && !primaryLive ? "border border-white/40 hover:bg-white/10" : "bg-blue-500 shadow-lg hover:bg-blue-400"}`}>
              {primaryLive ? <Clock className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
              {loading ? "Loading mocks…" : !primaryTest ? "No mock available" : starting === primaryTest.id ? "Opening mock…" : guest ? "Sign in to continue" : primaryLive ? "Resume your mock" : primaryFinished ? "Retake mock" : !testId && coinPrices?.[primaryTest.id] === 0 ? "Start free mock 01" : "Start mock"}
            </button>
            <p className="mt-3 text-xs font-medium text-blue-100">UPSC negative marking · Server-side timer · Instant analysis</p>
            {done.length > 0 && (
              <p className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-2 text-sm">
                <Trophy className="h-4 w-4 text-amber-300" />Your record: <strong>{done.length}</strong> attempt{done.length === 1 ? "" : "s"} · best <strong>{best!.toFixed(2)}</strong>
              </p>
            )}
          </div>
        </section>

        {sample}

        {error && !requiresSignIn && (
          <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">
            <p>{error}</p>
          </div>
        )}
        {loading && <div role="status" className="h-64 animate-pulse rounded-3xl border border-slate-200 bg-white" aria-label="Loading mocks" />}
        {!loading && !primaryTest && !error && (
          <p role="status" className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">{testId ? "This mock is unavailable." : copy.empty}</p>
        )}
        {testId && (
          <Link href="/mock-tests" className="inline-flex text-sm font-semibold text-blue-700 hover:underline">Back to your mocks</Link>
        )}

        {!embedded && (
          <section aria-label="Founder credentials" className="rounded-2xl border border-blue-100 bg-white px-5 py-4 shadow-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-blue-700">Built by Defence Pathshala</p>
            <p className="mt-1 text-sm font-bold text-slate-900">Rohit Kumar · IIT Kanpur · CAPF AC AIR 163 · CDS written qualified 4 times</p>
            <p className="mt-1 text-xs text-slate-600">Exam experience informing the learning platform. Original mock questions are not official UPSC papers.</p>
          </section>
        )}

        {/* Mock cards */}
        {tests.map((t, i) => {
          if (testId && t.id !== testId) return null;
          const languageBadge = mockLanguageBadge(t.code);
          const price = coinPrices?.[t.id];
          const rupees = price ? aboutRupees(price, cheapestPack(wallet?.plans)) : null;
          const access = wallet?.products.find((p) => p.engine === "mock" && p.test_id === t.id)?.access;
          const mine = byTest.get(t.id) ?? [];
          const live = mine.find((a) => a.status === "IN_PROGRESS" && !a.expired);
          const finished = mine.filter((a) => a.result).sort((a, b) => Date.parse(b.result!.completedAt) - Date.parse(a.result!.completedAt));
          const last = finished[0];
          const minutesLeft = live ? Math.max(0, Math.round((Date.parse(live.deadline) - now) / 60000)) : 0;
          return (
            <article key={t.id} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1.3fr_1fr]">
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800">Mock {String(mockCatalogueOrdinal(t,i + 1)).padStart(2, "0")}</span>
                    {languageBadge && <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">{languageBadge}</span>}
                    {price === 0 && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">Free</span>}
                    {typeof price === "number" && price > 0 && (hasMockAccess(access)
                      ? <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">{access === "grandfathered" ? "Free retakes" : "Access included"}</span>
                      : <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">{price} coins to unlock{rupees ? `, ${rupees}` : ""}</span>)}
                    {finished.length > 0 && <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">Attempted {finished.length}×</span>}
                  </div>
                  <div>
                    <h2 className="text-xl font-extrabold leading-snug tracking-tight sm:text-2xl">{t.title}</h2>
                    <p className="mt-1 text-sm text-slate-500">{copy.pattern}</p>
                  </div>
                  <dl className="grid grid-cols-3 gap-2 sm:gap-3">
                    {[[String(t.expected_questions), "Questions"], [String(Math.round(t.duration_seconds / 60)) + " min", "Duration"],
                      [Number(t.max_marks).toFixed(0), "Marks"]].map(([value, label]) => (
                      <div key={label} className="min-w-0 rounded-2xl bg-slate-50 px-2 py-3.5 text-center sm:px-4">
                        <dd className="text-xl font-extrabold tabular-nums text-slate-900 sm:text-2xl">{value}</dd>
                        <dt className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
                      </div>
                    ))}
                  </dl>
                </div>

                <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-100 bg-slate-50/70 p-5">
                  <ul className="space-y-2.5 text-sm text-slate-700">
                    <li className="flex gap-2"><Gauge className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />Negative marking {markingLabel(t)}</li>
                    <li className="flex gap-2"><Timer className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />Timer runs on our server and auto-submits at zero</li>
                    <li className="flex gap-2"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />Answers save as you go and survive a refresh</li>
                  </ul>
                  {last?.result && (
                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Your last score</p>
                      <p className="mt-0.5 text-2xl font-black tabular-nums">{last.result.score.toFixed(2)}<span className="text-sm font-bold text-slate-400"> / {last.result.maxMarks.toFixed(0)}</span></p>
                      <Link href={mockSessionHref(last.paperId, last.sessionId)} className={`mt-2 inline-flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm font-bold ${live ? "border border-blue-200 text-blue-700 hover:bg-blue-50" : "bg-blue-600 text-white hover:bg-blue-700"}`}><BarChart3 className="h-4 w-4" aria-hidden />See Analysis</Link>
                    </div>
                  )}
                  {live ? (
                    <button disabled={starting !== null} onClick={() => void start(t)}
                      className="flex min-h-14 w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-base font-bold text-white shadow-sm transition-colors hover:bg-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 disabled:opacity-50">
                      <Clock className="h-5 w-5" />{starting === t.id ? "Opening mock…" : `Resume mock · ${minutesLeft} min left`}
                    </button>
                  ) : (
                    <button disabled={attempts === null || starting !== null} onClick={() => chooseTest(t)}
                      className={`flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-5 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-50 ${last ? "border border-blue-200 bg-white text-blue-700 hover:bg-blue-50" : "bg-blue-600 text-white shadow-sm hover:bg-blue-700"}`}>
                      {finished.length ? <RotateCcw className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
                      {starting === t.id ? "Opening mock…" : guest ? "Sign in to continue" : finished.length ? "Retake" : "Start mock"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {!embedded && !loading && tests.length > 0 && (
          <nav aria-label={`Related ${copy.label} preparation`} className="flex flex-wrap gap-3 text-sm font-semibold">
            <Link href={copy.related.href} className="rounded-xl border border-blue-200 bg-white px-4 py-3 text-blue-700 hover:bg-blue-50">{copy.related.label}</Link>
            <Link href="/dashboard/practice" className="rounded-xl border border-blue-200 bg-white px-4 py-3 text-blue-700 hover:bg-blue-50">Practice by subject</Link>
          </nav>
        )}

        {/* How it works + what you get */}
        {!loading && tests.length > 0 && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section aria-label="How it works" className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900">How it works</h3>
              <ol className="mt-4 space-y-4">
                {[
                  { icon: FileCheck2, t: "Read the instructions", d: primaryTest ? `Same rules as the UPSC paper: ${primaryTest.expected_questions} questions, ${Math.round(primaryTest.duration_seconds / 3600 * 10) / 10} hours, one-third negative marking.` : "Same rules as the UPSC paper, including one-third negative marking." },
                  { icon: Timer, t: "Attempt in exam conditions", d: "Navigate freely, mark for review, and change answers. Everything saves in the background." },
                  { icon: LineChart, t: "Submit and get your analysis", d: "Score, subject and topic gaps, time per question, and every solution explained." },
                ].map(({ icon: Icon, t: title, d }, n) => (
                  <li key={title} className="flex gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700"><Icon className="h-4.5 w-4.5" /></span>
                    <div><p className="text-sm font-bold text-slate-900">{n + 1}. {title}</p><p className="text-sm text-slate-600">{d}</p></div>
                  </li>
                ))}
              </ol>
            </section>
            <section aria-label="Your analysis" className="rounded-3xl border border-slate-200 bg-gradient-to-br from-white to-blue-50/50 p-5 sm:p-6">
              <h3 className="text-base font-bold text-slate-900">What your analysis shows</h3>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { icon: Gauge, t: "Net score & negatives", d: "Marks earned, lost to wrong answers, and left on skips" },
                  { icon: Layers, t: "Subject & topic gaps", d: copy.areas },
                  { icon: Timer, t: "Time intelligence", d: "Where your time went, question by question" },
                  { icon: CheckCircle2, t: "Recoverable marks", d: "Easy and moderate questions you should have converted" },
                ].map(({ icon: Icon, t: title, d }) => (
                  <li key={title} className="rounded-2xl border border-slate-200 bg-white p-3.5">
                    <Icon className="h-4.5 w-4.5 text-blue-600" />
                    <p className="mt-2 text-sm font-bold text-slate-900">{title}</p>
                    <p className="text-xs text-slate-600">{d}</p>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        )}
      </div>

      <SignInRequiredDialog
        open={requiresSignIn}
        onClose={() => setError("")}
        nextUrl={signInNext}
        title="Sign in to attempt this mock"
        description={copy.signIn}
      />

      {/* Exam instructions before a new attempt */}
      <dialog ref={dialog} aria-labelledby="mock-brief-title" onClose={() => setBriefing(null)}
        className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/60">
        {briefing && (
          <div>
            <div className="bg-ink px-6 py-5 text-white">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brass-soft">Instructions</p>
              <h2 id="mock-brief-title" className="mt-1 text-xl font-black">{briefing.title}</h2>
            </div>
            <div className="space-y-4 px-6 py-5 text-sm leading-6 text-slate-700">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>{briefing.expected_questions} questions, {Math.round(briefing.duration_seconds / 60)} minutes, {Number(briefing.max_marks).toFixed(0)} marks. Each question has one correct answer.</li>
                {mockLanguageCoverage(briefing.code) === "full" && <li><strong>Available in English and Hindi.</strong> Questions open in English. Switch language during the paper without losing your answers or restarting the timer.</li>}
                {active === "nda-gat" ? <>
                  <li>Part A: 50 English questions (200 marks). Part B: 100 General Knowledge questions (400 marks), available in English and Hindi. You can switch the GK question language during the paper; Part A stays in English.</li>
                  <li>Marking: +4 correct, −4/3 wrong, zero if skipped.</li>
                </> : <li>Marking: {markingLabel(briefing)} per question. Skipped questions score zero.</li>}
                <li>The timer starts as soon as you begin and keeps running if you close the page. The test auto-submits at zero.</li>
                <li>Use the question palette to jump between questions and <strong>Mark for Review</strong> to come back later.</li>
                <li>Answers save automatically. If your connection drops, keep going — they sync when you are back online.</li>
              </ul>
              <BriefingCost price={coinPrices?.[briefing.id]} access={wallet?.products.find((p) => p.engine === "mock" && p.test_id === briefing.id)?.access} />
              <label className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <input type="checkbox" className="mt-1 h-4 w-4" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
                <span>I have read the instructions and I am ready to begin.</span>
              </label>
            </div>
            <div className="flex gap-3 border-t border-slate-100 px-6 py-4">
              <button type="button" className="min-h-11 flex-1 rounded-xl border border-slate-200 px-4 text-sm font-semibold" onClick={() => dialog.current?.close()}>Not now</button>
              <button type="button" disabled={!agreed || starting !== null} onClick={() => void start(briefing)}
                className="min-h-11 flex-1 rounded-xl bg-ink px-4 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-40">
                {starting ? "Starting…" : "Begin test"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </Shell>
  );
}

/** Says plainly what starting costs before the learner agrees; the spend itself is still confirmed separately. */
function BriefingCost({ price, access }: { price?: number; access?: string }) {
  if (typeof price !== "number" || price <= 0) return null;
  const included = hasMockAccess(access);
  return (
    <p className={`rounded-2xl border px-3 py-2.5 text-xs font-semibold leading-relaxed ${included ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-brass/50 bg-[#fbf6e4] text-ink"}`}>
      {included
        ? "Access to this mock is already included. Starting or retaking it won’t use any coins."
        : `Unlocking this mock uses ${price} coins from your wallet. You’ll be asked to confirm before anything is spent, and retakes after that cost nothing.`}
    </p>
  );
}

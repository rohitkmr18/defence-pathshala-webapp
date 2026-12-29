"use client";

import { ResumeCard } from "@/app/learn/courses/Courses";
import CurrentAffairsArchiveCard from "@/components/dashboard/CurrentAffairsArchiveCard";
import { useEffect, useState } from "react";
import Link from "@/components/common/AppLink";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight, Award, CheckCircle2, ClipboardCheck, Clock3, Crosshair, Flame, Layers3, Radar,
  RefreshCcw, Target, Trash2, Vault,
} from "lucide-react";
import type { LearnerIntelligence } from "@/lib/learner-intelligence";
import DpMockTestsCard from "./DpMockTestsCard";
import PremiumMockActivity from "./PremiumMockActivity";
import { dashboardMockContext, dashboardMockHref } from "@/lib/mock/dashboard-practice";
import MockPerformanceHub from "./MockPerformanceHub";
import { paperTabInfo, parseSeparatePaperTab, tabMode } from "@/lib/exam-registry";
import { LEARN_ON } from "@/lib/learn/mode";

interface Props {
  firstName: string;
  targetExams: string[];
  showSectionals: boolean;
}

/** Full mocks needed before trend and recurring-weakness claims are shown. */
const MOCK_EVIDENCE = 3;

function formatDuration(seconds: number) {
  if (!seconds) return "0m";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.round((seconds % 3600) / 60);
  return hours ? `${hours}h ${minutes}m` : `${minutes}m`;
}

function greeting() {
  const hour = new Date().getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

const card = "rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-6";
const eyebrow = "font-mono text-[11px] font-semibold uppercase tracking-[0.2em]";

export default function LearnerDashboardOverview({ firstName, targetExams, showSectionals }: Props) {
  const paperParam = useSearchParams().get("paper");
  const paperTab = parseSeparatePaperTab(paperParam);
  const paperLabel = paperTabInfo(paperTab).paperLabel;
  const examLabel = paperTab && tabMode(paperTab) === "nda" ? "NDA" : "CDS";
  const [loaded, setLoaded] = useState<{ paper: string | null; data: LearnerIntelligence } | null>(null);
  // Never show another paper's numbers while the selected tab is loading.
  const data = loaded && loaded.paper === paperTab ? loaded.data : null;
  const [error, setError] = useState(false);
  const [showAllSessions, setShowAllSessions] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState<string | null>(null);
  const [discarding, setDiscarding] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setError(false);
        const response = await fetch(`/api/learner-intelligence${paperTab ? `?paper=${paperTab}` : ""}`, { cache: "no-store" });
        if (!response.ok) throw new Error("Learner intelligence unavailable");
        const next = (await response.json()) as LearnerIntelligence;
        if (active) setLoaded({ paper: paperTab, data: next });
      } catch {
        if (active) setError(true);
      }
    };
    void load();
    const refresh = () => void load();
    window.addEventListener("dp_question_attempted", refresh);
    window.addEventListener("dp_practice_session_updated", refresh);
    return () => {
      active = false;
      window.removeEventListener("dp_question_attempted", refresh);
      window.removeEventListener("dp_practice_session_updated", refresh);
    };
  }, [paperTab, reloadKey]);

  async function discard(sessionId: string) {
    setDiscarding(sessionId);
    try {
      const response = await fetch(`/api/practice/session?session_id=${encodeURIComponent(sessionId)}`, { method: "DELETE" });
      if (response.ok) setReloadKey((key) => key + 1);
    } finally {
      setDiscarding(null);
      setConfirmDiscard(null);
    }
  }

  if (!data && !error) {
    return (
      <section aria-label="Loading your Command Centre" className="grid animate-pulse gap-5">
        <div className="h-72 rounded-3xl bg-ink/90" />
        <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <div className="h-48 rounded-3xl border border-slate-200 bg-white" />
          <div className="h-48 rounded-3xl border border-slate-200 bg-white" />
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-700">Preparation intelligence temporarily unavailable</p>
        <h1 className="mt-2 text-2xl font-black text-slate-900">Hi, {firstName}</h1>
        <p className="dp-description mt-2 max-w-xl text-sm text-slate-600">Your saved attempts are safe. Continue practice while the dashboard reconnects.</p>
        <Link href={targetExams[0] ? `/dashboard/practice?exam=${encodeURIComponent(targetExams[0])}` : "/dashboard/practice"}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-bold text-white">
          Continue Practice <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    );
  }

  const { overview, rhythm, nextBestMove, performanceCoach: coach } = data;
  const hasAnswers = overview.attempts > 0;
  const sessions = showAllSessions ? data.recentActivity : data.recentActivity.slice(0, 4);
  const maxDay = Math.max(1, ...rhythm.days.map((d) => d.answers));
  const showLegacyMockCard = !paperTab && (!targetExams.length || targetExams.includes("CDS"));
  const mockContext = dashboardMockContext(paperTab, targetExams);

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* ── Header: who you are, how you are doing, how regularly ─────────────────────── */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl shadow-slate-900/10 sm:p-8">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -right-24 -top-28 -z-10 h-80 w-80 rounded-full bg-blue-600/25 blur-[100px]" />
        <div aria-hidden className="absolute -bottom-32 left-1/3 -z-10 h-64 w-64 rounded-full bg-brass/10 blur-[90px]" />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className={`${eyebrow} text-brass-soft`}>{"// Command Centre"}</p>
          <span className="rounded-full border border-brass/30 bg-brass/10 px-3 py-1 text-xs font-semibold text-brass-soft">
            {paperTab ? `Viewing ${examLabel} · ${paperLabel}` : `Target: ${targetExams.length ? targetExams.join(" + ") : "set your exam"} · ${paperLabel}`}
          </span>
        </div>

        <h1 className="mt-4 break-words text-3xl font-black tracking-tight sm:text-4xl">
          <span suppressHydrationWarning>{greeting()}</span>, {firstName.trim() || "Aspirant"}.
        </h1>
        <p className="dp-description mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          {hasAnswers
            ? `${overview.uniqueQuestionsSolved} unique PYQs answered so far. Here is where you stand and what to do next.`
            : "Your record starts with the first answer. Ten PYQs are enough for DP to start reading your strengths."}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <Stat icon={<CheckCircle2 className="h-4 w-4" />} label="Answers saved" value={String(overview.attempts)} basis={`${overview.uniqueQuestionsSolved} unique PYQs`} />
          <Stat icon={<Target className="h-4 w-4" />} label="Accuracy" value={`${overview.accuracy}%`} basis={`${overview.correct} right · ${overview.incorrect} wrong`} meter={overview.accuracy} />
          <Stat icon={<Award className="h-4 w-4" />} label="Net score" value={`${overview.scorePercent}%`} basis={`Of max marks, after negatives · ${overview.attempts} answers`} meter={Math.max(0, overview.scorePercent)} />
          <Stat icon={<Clock3 className="h-4 w-4" />} label="Practice time" value={formatDuration(overview.practiceTimeSeconds)} basis={`${overview.completedSessions} sessions completed`} />
        </div>

        <div className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className={`${eyebrow} text-slate-400`}>Last 28 days</p>
            <div className="mt-2 flex h-9 items-end gap-[3px]" role="img"
              aria-label={`${rhythm.activeDays} active days in the last 28, ${rhythm.answersThisWeek} answers this week`}>
              {rhythm.days.map((day) => (
                <span key={day.date} title={`${day.date}: ${day.answers ? `${day.answers} answer${day.answers === 1 ? "" : "s"}` : day.active ? "showed up" : "no activity"}`}
                  className={`w-2 rounded-sm sm:w-2.5 ${day.answers ? "bg-brass" : day.active ? "bg-brass/40" : "bg-white/10"}`}
                  style={{ height: day.answers ? `${30 + (70 * day.answers) / maxDay}%` : day.active ? "30%" : "22%" }} />
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold text-white">
              <Flame className={`h-4 w-4 ${rhythm.streak ? "text-brass" : "text-slate-500"}`} />
              {rhythm.streak} day streak
            </span>
            {rhythm.longestStreak > rhythm.streak && (
              <span className="text-slate-300">Best {rhythm.longestStreak}</span>
            )}
            <span className="text-slate-300">{rhythm.activeDays} active days</span>
            <span className="text-slate-300">{rhythm.answersThisWeek} answers this week</span>
          </div>
        </div>
      </section>

      <CurrentAffairsArchiveCard />

      {/* ── One recommendation + quick routes ─────────────────────────────────────────── */}
      <div className="grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <section className={`${card} relative overflow-hidden`}>
          <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brass" />
          <p className={`${eyebrow} text-amber-700`}>Your next move</p>
          <h2 className="mt-2 break-words text-2xl font-black tracking-tight text-slate-900 line-clamp-2">{nextBestMove.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-2">{nextBestMove.reason}</p>
          <p className="mt-3 inline-flex rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-600">{nextBestMove.basis}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={nextBestMove.href}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/15 transition hover:bg-slate-800">
              {nextBestMove.type === "resume_session" ? "Resume" : nextBestMove.type === "review_mistakes" ? "Review mistakes" : "Start now"}
              <ArrowRight className="h-4 w-4" />
            </Link>
            {data.mistakes.unresolved > 0 && nextBestMove.type !== "review_mistakes" && (
              <Link href="/dashboard/mistakes" className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50">
                <RefreshCcw className="h-4 w-4" /> {data.mistakes.unresolved} unresolved mistakes
              </Link>
            )}
          </div>
        </section>

        <section className={card} aria-label="Quick routes">
          <p className={`${eyebrow} text-slate-500`}>Quick routes</p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <Route href="/dashboard/practice" icon={<Crosshair className="h-4 w-4" />} title="Drill" note="Build a timed or learn set" />
            <Route href="/dashboard/question-bank" icon={<Radar className="h-4 w-4" />} title="Decode" note="What UPSC repeats" />
            <Route href={dashboardMockHref(mockContext, "full")} icon={<ClipboardCheck className="h-4 w-4" />} title="Full Mocks" note="Timed papers + debrief" />
            <Route href="/dashboard/mistakes" icon={<Vault className="h-4 w-4" />} title="Mistakes Vault" note={`${data.mistakes.unresolved} to fix`} />
          </div>
          {showSectionals && <Link href={dashboardMockHref(mockContext, "sectional")}
            className="mt-2.5 flex min-h-11 items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/60 px-3 text-xs font-bold text-amber-950 hover:bg-amber-100">
            <span className="flex min-w-0 items-center gap-2"><Layers3 className="size-4 shrink-0" aria-hidden />Sectional Tests <span className="hidden font-normal text-amber-900 sm:inline">· Focus on one area</span></span>
            <ArrowRight className="size-3.5 shrink-0" aria-hidden />
          </Link>}
        </section>
      </div>

      {/* ── Weak areas and subject accuracy, side by side ─────────────────────────────── */}
      <div className="grid gap-5 lg:grid-cols-2">
        <section className={card}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className={`${eyebrow} text-rose-700`}>Needs attention</p>
              <h2 className="mt-1 text-lg font-black text-slate-900">Weakest high-yield topics</h2>
            </div>
            {data.mistakes.unresolved > 0 && <Link href="/dashboard/mistakes" className="text-sm font-bold text-blue-700 hover:underline">Mistakes</Link>}
          </div>
          {data.needsAttention.length ? (
            <ul className="mt-4 space-y-2.5">
              {data.needsAttention.map((area) => (
                <li key={`${area.exam}-${area.subject}-${area.topic}`} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5">
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{area.exam} · {area.subject}</p>
                    <p className="truncate font-bold text-slate-900">{area.topic}</p>
                    <p className="text-xs text-slate-500"><span className="font-semibold text-rose-700">{area.accuracy}%</span> over {area.attempts} answers · {area.corpusQuestions} PYQs exist</p>
                  </div>
                  <Link href={area.href} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-ink px-3 py-2 text-xs font-bold text-white hover:bg-slate-800">
                    Drill 10 <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <Evidence text="DP ranks a weak topic only after three answers in it. Keep drilling and this fills in." />
          )}
        </section>

        <section className={card}>
          <p className={`${eyebrow} text-blue-700`}>By subject</p>
          <h2 className="mt-1 text-lg font-black text-slate-900">Accuracy where you have practised</h2>
          {data.subjects.length ? (
            <ul className="mt-4 space-y-3">
              {data.subjects.map((row) => (
                <li key={`${row.exam}-${row.subject}`}>
                  <div className="flex items-baseline justify-between gap-3 text-sm">
                    <Link href={row.href} className="truncate font-bold text-slate-800 hover:text-blue-700 hover:underline">{row.subject}
                      <span className="ml-1.5 text-[11px] font-semibold text-slate-400">{row.exam}</span></Link>
                    <span className="shrink-0 font-mono text-xs text-slate-500"><b className="text-slate-900">{row.accuracy}%</b> · {row.attempts} {row.attempts === 1 ? "answer" : "answers"}{row.attempts < 10 && <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-sans text-[10px] font-bold uppercase tracking-wider text-slate-500" title="Fewer than 10 answers: an early read, not a verdict">Early</span>}</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                    <div className={`h-full rounded-full ${row.attempts < 10 ? "opacity-50 " : ""}${row.accuracy >= 70 ? "bg-emerald-500" : row.accuracy >= 45 ? "bg-amber-500" : "bg-rose-500"}`} style={{ width: `${row.accuracy}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Evidence text="Subject accuracy appears after your first answers." />
          )}
        </section>
      </div>

      {/* ── Sessions ──────────────────────────────────────────────────────────────────── */}
      <section className={card}>
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className={`${eyebrow} text-slate-500`}>Sessions</p>
            <h2 className="mt-1 text-lg font-black text-slate-900">Pick up where you left off</h2>
          </div>
          {data.hiddenEmptySessions > 0 && (
            <p className="text-xs text-slate-500">{data.hiddenEmptySessions} unanswered session{data.hiddenEmptySessions === 1 ? "" : "s"} older than a day hidden</p>
          )}
        </div>
        {sessions.length ? (
          <ul className="mt-4 divide-y divide-slate-100">
            {sessions.map((session) => {
              const total = session.totalQuestions || session.answered;
              const progress = total ? Math.min(100, Math.round((session.answered / total) * 100)) : 0;
              return (
                <li key={session.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-4">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold text-slate-900">{session.title}</p>
                    <div className="mt-1 flex items-center gap-3">
                      <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-100" aria-hidden>
                        <div className={`h-full rounded-full ${session.isCompleted ? "bg-emerald-500" : "bg-blue-500"}`} style={{ width: `${session.isCompleted ? 100 : progress}%` }} />
                      </div>
                      <p className="text-xs text-slate-500">
                        {session.answered}/{total} answered · {session.correct} right · {session.incorrect} wrong · {session.mode.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {session.isCompleted ? (
                      <>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Completed</span>
                        {session.analysisHref && <Link href={session.analysisHref} className="rounded-lg px-2 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-50">Analysis</Link>}
                      </>
                    ) : confirmDiscard === session.id ? (
                      <>
                        <span className="text-xs text-slate-500">Saved answers stay.</span>
                        <button type="button" onClick={() => discard(session.id)} disabled={discarding === session.id}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-60">
                          {discarding === session.id ? "Discarding…" : "Discard"}
                        </button>
                        <button type="button" onClick={() => setConfirmDiscard(null)} className="rounded-lg px-2 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100">Keep</button>
                      </>
                    ) : (
                      <>
                        {session.resumeHref && <Link href={session.resumeHref} className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100">Resume</Link>}
                        <button type="button" onClick={() => setConfirmDiscard(session.id)} aria-label={`Discard ${session.title}`} title="Discard session"
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <Evidence text="Your drills and full papers will appear here." />
        )}
        {data.recentActivity.length > 4 && (
          <button type="button" onClick={() => setShowAllSessions((show) => !show)} aria-expanded={showAllSessions}
            className="mt-4 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100">
            {showAllSessions ? "Show latest 4" : `Show all ${data.recentActivity.length} sessions`}
          </button>
        )}
      </section>

      {/* ── Mocks: claims only once there is enough evidence ─────────────────────────── */}
      {LEARN_ON && <ResumeCard />}
      {data.premiumMocks ? <PremiumMockActivity activity={data.premiumMocks} offerResume showSectionals={showSectionals} /> : showLegacyMockCard && <DpMockTestsCard />}
      {coach.mocksCompleted >= MOCK_EVIDENCE ? (
        <section id="performance-coach" className="scroll-mt-20">
          <p className={`${eyebrow} text-slate-500`}>PYQ full-paper debrief</p>
          <h2 className="mb-4 mt-1 text-lg font-black text-slate-900">Score trajectory across {coach.mocksCompleted} PYQ papers</h2>
          <MockPerformanceHub snapshot={coach} />
        </section>
      ) : (
        <section id="performance-coach" className={`${card} flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between`}>
          <div>
            <p className={`${eyebrow} text-slate-500`}>PYQ full-paper debrief</p>
            <h2 className="mt-1 text-lg font-black text-slate-900">
              {coach.mocksCompleted ? `${coach.mocksCompleted} of ${MOCK_EVIDENCE} full PYQ papers done` : "No full PYQ paper yet"}
            </h2>
            <p className="dp-description mt-1 max-w-xl text-sm text-slate-600">
              {coach.mocksCompleted
                ? `Last: ${coach.lastMockTitle} · ${coach.averageScore} average net marks. Score trend and recurring weak topics unlock after ${MOCK_EVIDENCE} papers.`
                : `Attempt a timed full paper to get a net score with negatives. Trends unlock after ${MOCK_EVIDENCE} papers.`}
            </p>
            <div className="mt-3 flex gap-1.5" aria-hidden>
              {Array.from({ length: MOCK_EVIDENCE }, (_, i) => (
                <span key={i} className={`h-1.5 w-10 rounded-full ${i < coach.mocksCompleted ? "bg-brass" : "bg-slate-200"}`} />
              ))}
            </div>
          </div>
          <Link href={paperTab ? `/dashboard/practice/full-paper?paper=${paperTab}` : "/dashboard/practice/full-paper"} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:bg-slate-800">
            Open PYQ Papers <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}
    </div>
  );
}

function Stat({ icon, label, value, basis, meter }: { icon: React.ReactNode; label: string; value: string; basis: string; meter?: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-3.5 backdrop-blur-sm sm:p-4">
      <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        <span className="text-brass-soft">{icon}</span>{label}
      </p>
      <p className="dp-description mt-2 text-2xl font-black tracking-tight sm:text-3xl">{value}</p>
      <p className="mt-0.5 truncate text-[11px] text-slate-400" title={basis}>{basis}</p>
      {typeof meter === "number" && (
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10" aria-hidden>
          <div className="h-full rounded-full bg-brass" style={{ width: `${Math.min(100, meter)}%` }} />
        </div>
      )}
    </div>
  );
}

function Route({ href, icon, title, note }: { href: string; icon: React.ReactNode; title: string; note: string }) {
  return (
    <Link href={href} className="group rounded-2xl border border-slate-200 p-3.5 transition hover:border-slate-300 hover:bg-slate-50">
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-brass-soft">{icon}</span>
      <span className="mt-2.5 flex items-center gap-1 text-sm font-black text-slate-900">
        {title}<ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
      </span>
      <span className="block text-xs text-slate-500">{note}</span>
    </Link>
  );
}

function Evidence({ text }: { text: string }) {
  return <p className="dp-description mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">{text}</p>;
}

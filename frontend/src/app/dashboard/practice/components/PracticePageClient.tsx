"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Target,
  FileText,
  ArrowRight,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Loader2,
  ArrowLeft,
  BookOpen,
  ClipboardCheck,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { fullPaperDestination } from "@/lib/full-paper-intent";
import { safeLearningReturn } from "@/lib/learning-navigation";
import { trackLearningEvent } from "@/lib/learning-events";

import MockCatalogue from "@/components/mock/MockCatalogue";
import type { MockPaperId } from "@/lib/mock/papers";

/** Full-paper DP mocks offered on the GS tab: CDS GK and CAPF Paper I. */
const GS_DP_MOCK_PAPERS: readonly MockPaperId[] = ["cds-gk", "capf-p1"];
import SignInRequiredDialog from "@/components/auth/SignInRequiredDialog";
import type { FullPaperDefinition } from "@/components/practice/FullPaperHero";
import FullPaperGrid from "@/components/practice/FullPaperGrid";
import QuestionDistributionChart from "@/components/practice/QuestionDistributionChart";
import PracticeFilters, { type FilterOverride } from "./PracticeFilters";
import {
  buildPracticeSessionUrl,
  buildPracticeUrl,
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
} from "@/lib/question-filters";
import { paperTabInfo, parseSeparatePaperTab } from "@/lib/exam-registry";

// ─── Active filter shape ───────────────────────────────────────────────────────

export interface ActiveFilters {
  exams: string[];
  years: number[];
  cycles: string[];
  subjects: string[];
  topics: string[];
  subtopics?: string[];
  difficulty?: string;
  allExamsSelected?: boolean;
}

// ─── Main Client Component ───────────────────────────────────────────────────

export default function PracticePageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo");

  const practiceMode = searchParams.get("mode") === "full_paper" ? "full-paper" : "targeted";
  const paperTabParam = parseSeparatePaperTab(searchParams.get("paper"));
  const isPaperTab = paperTabParam !== null;
  const sessionStyle = searchParams.get("mode") === "attempt" ? "attempt" : "instant";
  // DP Mock Tests: CDS GK on the GS tab, CDS English on the English tab. Hidden unless the release flag is exactly "true".
  const dpMockPaper: MockPaperId | null = !isPaperTab ? "cds-gk" : paperTabParam === "english" ? "cds-english" : null;
  const dpMocksEnabled = process.env.NEXT_PUBLIC_MOCK_CDS_ENABLED === "true" && dpMockPaper !== null;
  const [fullPaperTab, setFullPaperTab] = useState<"upsc" | "dp">(searchParams.get("fp") === "dp" ? "dp" : "upsc");
  function selectFullPaperTab(tab: "upsc" | "dp") {
    setFullPaperTab(tab);
    const url = new URL(window.location.href);
    if (tab === "dp") url.searchParams.set("fp", "dp"); else url.searchParams.delete("fp");
    window.history.replaceState(null, "", url.pathname + url.search);
  }

  function preserveIntent(filters: ActiveFilters, style: "instant" | "attempt" = sessionStyle, workflow: "targeted" | "full-paper" = practiceMode) {
    const parsed = parseFiltersFromSearchParams(searchParams);
    const url = buildPracticeUrl({ ...parsed, ...filters,
      mode: workflow === "full-paper" ? "full_paper" : style,
      returnTo: returnTo ? safeLearningReturn(returnTo) : undefined,
      origin: parsed.origin || (returnTo?.includes("question-bank") ? "explore" : "practice"),
    });
    if (url !== window.location.pathname + window.location.search) window.history.replaceState(null, "", url);
  }
  const preserveIntentRef = useRef(preserveIntent);
  useEffect(() => { preserveIntentRef.current = preserveIntent; });

  const [activeFilters, setActiveFilters] = useState<ActiveFilters>(() => {
    const parsed = parseFiltersFromSearchParams(searchParams);
    return {
      exams: parsed.exams,
      years: parsed.years,
      cycles: parsed.cycles,
      subjects: parsed.subjects,
      topics: parsed.topics,
      subtopics: parsed.subtopics,
      difficulty: "",
    };
  });

  const [questionCount, setQuestionCount] = useState<number | null>(null);
  // How many matching questions one session loads; the player never silently loads a different number.
  const [setSize, setSetSize] = useState<number>(25);
  const [countLoading, setCountLoading] = useState(false);

  // Accordion for question distribution chart
  const [showDistribution, setShowDistribution] = useState(false);

  // Auth state — check once on mount
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [showAuthGate, setShowAuthGate] = useState(false);
  const [pendingPaperUrl, setPendingPaperUrl] = useState("/dashboard/practice/full-paper");

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => {
      setIsAuthenticated(!!data.user);
    });
  }, []);

  // ── Fetch live question count whenever filters change ──────────────────────
  useEffect(() => {
    let cancelled = false;

    async function fetchCount() {
      if (activeFilters.exams.length === 0) {
        setQuestionCount(null);
        setCountLoading(false);
        return;
      }

      setCountLoading(true);

      try {
        const params = serializeFiltersToSearchParams({
          exams: activeFilters.exams,
          years: activeFilters.years,
          cycles: activeFilters.cycles,
          subjects: activeFilters.subjects,
          topics: activeFilters.topics,
          subtopics: activeFilters.subtopics,
          difficulties: [],
          paper: paperTabParam ?? undefined,
        });

        const res = await fetch(
          `/api/practice/count?${params.toString()}`,
          { cache: "no-store" }
        );

        if (!cancelled) {
          if (res.ok) {
            const data = (await res.json()) as { count: number };
            setQuestionCount(data.count);
          } else {
            setQuestionCount(0);
          }
        }
      } catch {
        if (!cancelled) {
          setQuestionCount(0);
        }
      } finally {
        if (!cancelled) {
          setCountLoading(false);
        }
      }
    }

    void fetchCount();

    return () => {
      cancelled = true;
    };
  }, [activeFilters, paperTabParam]);

  // ── External filter override (from chart bar clicks) ───────────────────────
  const [filterOverride, setFilterOverride] = useState<FilterOverride | null>(null);

  const handleBarClick = useCallback(
    (type: "cycle" | "year" | "exam", value: string | number) => {
      setFilterOverride({
        type,
        value,
        timestamp: Date.now(),
      });
    },
    []
  );

  const handleViewAllYears = useCallback(() => {
    setFilterOverride({
      type: "all_years",
      timestamp: Date.now(),
    });
  }, []);

  const handleFilterChange = useCallback((filters: ActiveFilters) => {
    setActiveFilters((prev) => {
      const examsSame = prev.exams.length === filters.exams.length && prev.exams.every((e, i) => e === filters.exams[i]);
      const yearsSame = prev.years.length === filters.years.length && prev.years.every((y, i) => y === filters.years[i]);
      const cyclesSame = prev.cycles.length === filters.cycles.length && prev.cycles.every((c, i) => c === filters.cycles[i]);
      const subjectsSame = prev.subjects.length === filters.subjects.length && prev.subjects.every((s, i) => s === filters.subjects[i]);
      const topicsSame = prev.topics.length === filters.topics.length && prev.topics.every((t, i) => t === filters.topics[i]);
      const subtopicsSame = (prev.subtopics?.length ?? 0) === (filters.subtopics?.length ?? 0) &&
        (prev.subtopics ?? []).every((st, i) => st === (filters.subtopics ?? [])[i]);
      const diffSame = prev.difficulty === filters.difficulty;
      const allExamsSame = prev.allExamsSelected === filters.allExamsSelected;

      if (examsSame && yearsSame && cyclesSame && subjectsSame && topicsSame && subtopicsSame && diffSame && allExamsSame) {
        return prev;
      }
      return filters;
    });
    setShowAuthGate(false);
    preserveIntentRef.current(filters);
  }, []);

  // ── Auth-gated Full Paper Navigation ───────────────────────────────────────
  function requireAuth(navigateTo: string) {
    if (isAuthenticated !== true) {
      setPendingPaperUrl(navigateTo);
      setShowAuthGate(true);
      return;
    }
    router.push(navigateTo);
  }

  function handleStartFullPaper(paper: FullPaperDefinition) {
    const url = new URL(fullPaperDestination(paper), "https://learning.invalid");
    if (returnTo) url.searchParams.set("returnTo", safeLearningReturn(returnTo));
    const origin = searchParams.get("origin");
    if (origin) url.searchParams.set("origin", origin);
    requireAuth(`${url.pathname}${url.search}`);
  }

  function handleStartPractice() {
    const sessionUrl = buildPracticeSessionUrl(
      {
        ...parseFiltersFromSearchParams(searchParams),
        exams: activeFilters.exams,
        years: activeFilters.years,
        cycles: activeFilters.cycles,
        subjects: activeFilters.subjects,
        topics: activeFilters.topics,
        subtopics: activeFilters.subtopics,
        difficulties: [],
        limit: (questionCount ? Math.min(setSize, questionCount) : 0) || undefined,
      },
      {
        mode: sessionStyle,
        returnTo: returnTo || undefined,
      }
    );
    trackLearningEvent("practice_launch", { mode: sessionStyle, origin: searchParams.get("origin") || "practice" });
    router.push(sessionUrl);
  }

  const primaryExam = activeFilters.exams[0] ?? "";
  const sessionSize = questionCount ? Math.min(setSize, questionCount) : 0;
  const isCtaDisabled = countLoading || questionCount === 0 || questionCount === null;

  // Filter summary breadcrumbs
  const filterSummary = [
    paperTabParam ? paperTabInfo(paperTabParam).fullLabel : activeFilters.exams.join("/"),
    activeFilters.subjects.length > 0 ? (activeFilters.subjects.length === 1 ? activeFilters.subjects[0] : `${activeFilters.subjects.length} Subjects`) : "All Subjects",
    activeFilters.topics.length > 0 ? (activeFilters.topics.length === 1 ? activeFilters.topics[0] : `${activeFilters.topics.length} Topics`) : null,
  ].filter(Boolean).join(" › ");

  return (
    <div className="space-y-6">
      {/* Return to Explore Bar if originated from Explore */}
      {returnTo && (
        <div className="flex items-center gap-2 pb-2">
          <Link
            href={safeLearningReturn(returnTo)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-blue-700 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{safeLearningReturn(returnTo) === "/dashboard/mistakes" ? "Back to Mistakes" : safeLearningReturn(returnTo) === "/dashboard" ? "Back to Dashboard" : "← Back to Explore (Preserve Filters)"}</span>
          </Link>
        </div>
      )}

      {/* ── Header: what Drill is + the two workflows ─────────────────────── */}
      <div className="relative isolate overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-xl shadow-slate-900/10 sm:p-7">
        <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
        <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-72 w-72 rounded-full bg-blue-600/25 blur-[100px]" />
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-brass-soft">{"// Drill"}</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight">Build your drill</h2>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              {practiceMode === "targeted"
                ? "Pick a subject, narrow to topics if you like, choose how many and start. Counts update as you go."
                : "Sit a complete past paper under exam timing, with negative marking and a full debrief."}
            </p>
          </div>
          <div role="group" aria-label="Drill type" className="flex w-full rounded-2xl border border-white/10 bg-white/5 p-1 sm:max-w-sm">
            {([["targeted", "Topic drill", Target], ["full-paper", "Full paper", FileText]] as const).map(([id, label, Icon]) => (
              <button key={id} type="button" aria-pressed={practiceMode === id}
                onClick={() => { preserveIntent(activeFilters, sessionStyle, id); }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition cursor-pointer ${
                  practiceMode === id ? "bg-brass text-ink shadow" : "text-slate-300 hover:text-white"}`}>
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <SignInRequiredDialog
        open={showAuthGate}
        onClose={() => setShowAuthGate(false)}
        nextUrl={pendingPaperUrl}
        title="Sign in to attempt Full Paper mocks"
        description="Full-paper simulations require an account to save your answers and review your performance. Targeted practice remains available without signing in."
        actionLabel="Sign in to attempt full paper"
      />

      {/* ═══════════════════════════════════════════════════════════════════════
          MODE 1: TARGETED PRACTICE (PRIMARY USER FLOW)
          ═══════════════════════════════════════════════════════════════════════ */}
      {practiceMode === "targeted" && (
        <div className="space-y-6">
          {/* Main Progressive Filter Card */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(15,23,42,0.05)] sm:p-7">
            <PracticeFilters
              key={paperTabParam ?? "gs"}
              paper={paperTabParam}
              onFilterChange={handleFilterChange}
              filterOverride={filterOverride}
            />
          </div>

          {/* How to drill: two clear modes */}
          <div role="radiogroup" aria-label="How to drill" className="grid gap-3 sm:grid-cols-2">
            {([
              ["instant", "Learn", "Answer, then see the right option and the explanation straight away. Best for new topics."],
              ["attempt", "Exam", "Timed, no hints, UPSC negative marking. Results and analysis at the end."],
            ] as const).map(([id, title, copy]) => {
              const on = sessionStyle === id;
              return (
                <button key={id} type="button" role="radio" aria-checked={on} onClick={() => { preserveIntent(activeFilters, id); }}
                  className={`rounded-2xl border p-4 text-left transition cursor-pointer ${on ? "border-ink bg-white shadow-md ring-1 ring-ink" : "border-slate-200 bg-white/70 hover:border-slate-300 hover:bg-white"}`}>
                  <span className="flex items-center gap-2">
                    <span aria-hidden className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${on ? "border-ink" : "border-slate-300"}`}>
                      {on && <span className="h-2 w-2 rounded-full bg-ink" />}
                    </span>
                    <span className="text-sm font-black text-slate-900">{title}</span>
                  </span>
                  <span className="mt-1.5 block text-xs leading-relaxed text-slate-600">{copy}</span>
                </button>
              );
            })}
          </div>

          {/* Sticky start bar: how many, and go */}
          <div className="sticky bottom-[calc(5rem+env(safe-area-inset-bottom))] lg:bottom-4 z-20 rounded-3xl border border-white/10 bg-ink/95 p-4 text-white shadow-2xl shadow-slate-900/25 backdrop-blur-md sm:p-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex items-baseline gap-2">
                  {countLoading ? (
                    <Loader2 className="h-5 w-5 animate-spin text-brass" />
                  ) : (
                    <span className="text-3xl font-black tracking-tight">{(questionCount ?? 0).toLocaleString("en-IN")}</span>
                  )}
                  <span className="text-sm font-semibold text-slate-300">questions match</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">{filterSummary}</p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div role="group" aria-label="Questions per drill" className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1 text-xs font-semibold">
                  {[10, 25, 50, 100].map((n) => (
                    <button key={n} type="button" aria-pressed={setSize === n} onClick={() => setSetSize(n)}
                      className={`min-w-10 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${setSize === n ? "bg-white font-bold text-ink" : "text-slate-300 hover:text-white"}`}>
                      {n}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleStartPractice}
                  disabled={isCtaDisabled}
                  className={`inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl px-6 py-3 text-sm font-black transition cursor-pointer sm:flex-none ${
                    isCtaDisabled ? "cursor-not-allowed bg-white/10 text-slate-400" : "bg-brass text-ink hover:bg-brass-soft active:scale-[0.98]"
                  }`}
                >
                  <span>{sessionSize > 0 ? `Start ${sessionSize}-question ${sessionStyle === "attempt" ? "exam" : "drill"}` : "Start drill"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible Question Distribution Chart */}
          <div className="rounded-3xl border border-slate-200/80 bg-white">
            <button
              type="button"
              aria-expanded={showDistribution}
              onClick={() => setShowDistribution((prev) => !prev)}
              className="flex w-full items-center justify-between p-5 text-left transition hover:bg-slate-50/60 rounded-3xl cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <BarChart3 className="h-4 w-4 text-amber-700" />
                <span className="text-sm font-bold text-slate-800">How these questions spread across years</span>
              </div>
              <span className="text-slate-400">
                {showDistribution ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </span>
            </button>

            {showDistribution && (
              <div className="border-t border-slate-100 p-5 sm:p-7">
                <QuestionDistributionChart
                  key={paperTabParam ?? "gs"}
                  paper={paperTabParam}
                  activeFilters={activeFilters}
                  allExamsSelected={activeFilters.allExamsSelected}
                  onBarClick={handleBarClick}
                  onViewAllYears={handleViewAllYears}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          MODE 2: FULL PAPER SIMULATION (DECOUPLED FLOW)
          ═══════════════════════════════════════════════════════════════════════ */}
      {practiceMode === "full-paper" && (
        <div className="space-y-6">
          {dpMocksEnabled && (
            <div role="tablist" aria-label="Full paper source" className="flex w-full max-w-sm rounded-2xl border border-slate-200 bg-slate-100/90 p-1 shadow-2xs">
              {([["upsc", "Past UPSC Papers", BookOpen], ["dp", "DP Mock Tests", ClipboardCheck]] as const).map(([id, label, Icon]) => (
                <button key={id} type="button" role="tab" aria-selected={fullPaperTab === id}
                  onClick={() => selectFullPaperTab(id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition cursor-pointer ${
                    fullPaperTab === id ? "bg-white text-blue-600 shadow-xs" : "text-slate-600 hover:text-slate-900"
                  }`}>
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}
          {dpMocksEnabled && fullPaperTab === "dp" ? (
            dpMockPaper === "cds-gk" ? (
              <MockCatalogue key="gs-dp" embedded switchable papers={GS_DP_MOCK_PAPERS} paper={searchParams.get("mock") === "capf-p1" ? "capf-p1" : "cds-gk"} />
            ) : (
              <MockCatalogue key={dpMockPaper ?? "cds-gk"} embedded paper={dpMockPaper ?? "cds-gk"} />
            )
          ) : (
            <FullPaperGrid
              key={paperTabParam ?? "gs"}
              paperTab={paperTabParam ?? undefined}
              onStart={handleStartFullPaper}
              initialExam={primaryExam}
            />
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "@/components/common/AppLink";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ArrowLeft, CheckCircle2, Loader2, Sparkles } from "lucide-react";
import type { PracticeQuestion, PlayerMode, OptionKey } from "@/lib/practice-types";
import PracticePersistenceStatus from "@/components/practice/PracticePersistenceStatus";
import QuestionPlayer from "@/components/practice/player/QuestionPlayer";
import FilteredAttemptDebrief from "@/components/practice/analysis/FilteredAttemptDebrief";
import {
  recordQuestionAttempt,
  initializeSession,
  completePracticeSession,
  claimCompletedPracticeSession,
  persistPracticeTiming,
  getLocalSession,
  LOCAL_SESSION_PREFIX,
  settleActiveDrillCreation,
  clearLocalSession,
  loadResumeSession,
  restoreQuestionOrder,
  saveLocalSession,
  latestSessionSnapshot,
  PRACTICE_SESSION_UPDATED_EVENT,
  type ActivePracticeSession,
} from "@/lib/practice-session-client";
import {
  parseFiltersFromSearchParams,
  serializeFiltersToSearchParams,
  buildPracticeUrl,
} from "@/lib/question-filters";
import { getGuestDrillSeenIds } from "@/lib/drill-selection";
import { safeLearningReturn } from "@/lib/learning-navigation";
import { trackLearningEvent } from "@/lib/learning-events";
import { PYQ_HISTORY_ORIGIN, PYQ_HISTORY_PATH, PYQ_SET_SIZES } from "@/lib/pyq-practice-pilot";

// ─── Props ───────────────────────────────────────────────────────────────────

interface SessionPageClientProps {
  exactQuestionId?: string;
  mode: PlayerMode;
  exam?: string;
  year?: string;
  cycle?: string;
  subject?: string;
  topic?: string;
  subtopic?: string;
  difficulty?: string;
  intelligenceOnly?: boolean;
  limit?: number;
  returnTo?: string;
  origin?: string;
  resume?: boolean;
  specificIds?: string;
  resumeSessionId?: string;
  analysis?: boolean;
}

// ─── Loading skeleton ─────────────────────────────────────────────────────────

function SessionSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-5 animate-pulse">
      <div className="h-16 rounded-2xl bg-slate-200" />
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-5 flex gap-2">
          <div className="h-6 w-24 rounded-full bg-slate-200" />
          <div className="h-6 w-36 rounded-full bg-slate-200" />
        </div>
        <div className="mb-8 space-y-2.5">
          <div className="h-4 w-full rounded bg-slate-200" />
          <div className="h-4 w-5/6 rounded bg-slate-200" />
          <div className="h-4 w-4/6 rounded bg-slate-200" />
        </div>
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-14 rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
      <div className="flex justify-between">
        <div className="h-11 w-28 rounded-xl bg-slate-200" />
        <div className="h-11 w-36 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ returnUrl }: { returnUrl: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center rounded-3xl border border-dashed border-slate-200 bg-white p-8">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 text-2xl">
        🔍
      </div>
      <h2 className="text-xl font-black text-slate-900">No questions found</h2>
      <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-500">
        The current filters returned no matching questions. Try adjusting your
        syllabus filters or expanding the year range.
      </p>
      <Link
        href={returnUrl}
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-xs sm:text-sm font-bold text-white shadow-sm transition hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Return to Filters
      </Link>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function SessionPageClient({
  mode,
  exactQuestionId,
  exam,
  year,
  cycle,
  subject,
  topic,
  subtopic,
  difficulty,
  intelligenceOnly,
  limit,
  returnTo,
  origin,
  resume,
  specificIds,
  resumeSessionId,
  analysis = false,
}: SessionPageClientProps) {
  const router = useRouter();
  const liveSearchParams = useSearchParams();
  const [questions, setQuestions] = useState<PracticeQuestion[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, OptionKey>>({});
  const [sessionId, setSessionId] = useState<string | undefined>(undefined);
  const [initialIndex, setInitialIndex] = useState(0);
  const [restoredSession, setRestoredSession] = useState<ActivePracticeSession | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingCompletion, setSavingCompletion] = useState(false);
  const completionRef = useRef(false);
  const sessionMode: PlayerMode = restoredSession?.mode === "attempt" ? "attempt" : restoredSession ? "instant" : mode;
  const startTimeRef = useRef<number>(0);
  const elapsedBaseRef = useRef(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timeSpentSeconds, setTimeSpentSeconds] = useState<number>(0);
  const [guestSaveHref, setGuestSaveHref] = useState<string | null>(null);
  const [claimError, setClaimError] = useState(false);
  const isPyqPilot = origin === PYQ_HISTORY_ORIGIN;

  useEffect(() => {
    if (!sessionId || exactQuestionId) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("session_id") === sessionId && url.searchParams.get("resume") === "true") return;
    url.searchParams.set("resume", "true"); url.searchParams.set("session_id", sessionId);
    router.replace(`${url.pathname}${url.search}`, { scroll: false });
  }, [sessionId, router, exactQuestionId]);

  useEffect(() => {
    const refreshGuestSaveHref = () => {
      const local = getLocalSession();
      if (!completed || !sessionId || local?.id !== sessionId || local.cloud_status !== "local") {
        setGuestSaveHref(null);
        return;
      }
      const next = new URL(window.location.href);
      next.searchParams.set("claim", "1");
      next.searchParams.set("resume", "true");
      next.searchParams.set("session_id", sessionId);
      setGuestSaveHref(`/auth/login?next=${encodeURIComponent(next.pathname + next.search)}`);
    };
    refreshGuestSaveHref();
    window.addEventListener(PRACTICE_SESSION_UPDATED_EVENT, refreshGuestSaveHref);
    return () => window.removeEventListener(PRACTICE_SESSION_UPDATED_EVENT, refreshGuestSaveHref);
  }, [sessionId, completed]);

  // Parse the browser URL directly so repeated v2 filter keys remain intact.
  // Server searchParams can collapse repeated keys into arrays, and the legacy
  // array parser treats commas inside taxonomy labels as separators.
  const parsedFilters = useMemo(
    () => parseFiltersFromSearchParams(new URLSearchParams(liveSearchParams.toString())),
    [liveSearchParams]
  );

  // Build header label and breadcrumb
  const filterLabel =
    restoredSession?.title || [subject, topic, subtopic].filter(Boolean).join(" › ") ||
    exam ||
    "Practice Session";

  // Determine Back Button destination
  const backHref = safeLearningReturn(returnTo || restoredSession?.filters.returnTo,
    buildPracticeUrl(restoredSession?.filters || parsedFilters));
  const backLabel = backHref === "/dashboard/mistakes" ? "Back to Mistakes" : backHref === "/dashboard" ? "Back to Dashboard" : backHref.includes("question-bank")
    ? "Back to Explore"
    : backHref === PYQ_HISTORY_PATH ? "Back to CDS History"
    : backHref.startsWith("/current-affairs") ? "Back to Current Affairs" : "Back to Practice";

  useEffect(() => {
    let cancelled = false;

    async function loadSessionAndQuestions() {
      startTimeRef.current = Date.now();
      setLoading(true);
      setError(null);
      try {
        const url = new URL(window.location.href);
        const requestedSessionId = resumeSessionId || url.searchParams.get("session_id") || undefined;
        const isClaim = url.searchParams.get("claim") === "1";
        const localCandidate = isClaim
          ? getLocalSession(requestedSessionId) ?? getLocalSession()
          : null;
        const claimCompletedLocal =
          localCandidate?.is_completed === true &&
          (!requestedSessionId ||
            localCandidate.id === requestedSessionId ||
            localCandidate.server_id === requestedSessionId)
            ? localCandidate
            : null;
        if (isClaim && !claimCompletedLocal) throw new Error("This completed set is not available on this device.");
        let saved = exactQuestionId ? null : claimCompletedLocal || (analysis || resume || url.searchParams.get("resume") === "true"
          ? await loadResumeSession(requestedSessionId, { allowCompleted: analysis }) : null);
        if (cancelled) return;
        if (saved?.mode === "full_paper") {
          const params = serializeFiltersToSearchParams({ ...saved.filters,
            returnTo: returnTo || saved.filters.returnTo, origin: origin || saved.filters.origin });
          params.set("resume", "true"); params.set("session_id", saved.id);
          window.location.replace(`/dashboard/practice/full-paper?${params}`);
          return;
        }
        const params = serializeFiltersToSearchParams({
          ...(saved?.filters || parsedFilters),
          limit: saved ? saved.question_ids.length : limit || 100,
        });

        if (saved) {
          params.set("ids", saved.question_ids.join(","));
        } else if (specificIds) {
          params.set("ids", specificIds);
        }

        if (exactQuestionId) params.set("question_id", exactQuestionId);
        const freshDrill = !saved && !specificIds && !exactQuestionId && !isClaim && !analysis && !resume;
        if (freshDrill) await settleActiveDrillCreation();
        if (cancelled) return;
        const res = await fetch(
          `/api/practice/questions?${params.toString()}`,
          freshDrill
            ? { method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ seenIds: getGuestDrillSeenIds(() => window.localStorage, LOCAL_SESSION_PREFIX) }) }
            : { cache: "no-store" }
        );

        if (!cancelled && res.ok) {
          const data = (await res.json()) as {
            questions: PracticeQuestion[];
            total: number;
          };
          const fetchedQuestions = saved
            ? restoreQuestionOrder(saved.question_ids, data.questions || [])
            : data.questions || [];
          if (exactQuestionId && (fetchedQuestions.length !== 1 || fetchedQuestions[0].question_id !== exactQuestionId)) {
            throw new Error("This linked PYQ is unavailable. No other question has been substituted.");
          }
          const expected = saved?.question_ids.length ?? limit;
          if (isPyqPilot && expected && PYQ_SET_SIZES.some(size => size === expected) && fetchedQuestions.length !== expected) {
            throw new Error("This set could not be loaded in full. Return to CDS History to try another size.");
          }
          if (saved) saved = latestSessionSnapshot(saved);
          setQuestions(fetchedQuestions);

          if (fetchedQuestions.length > 0) {
            // Check if resuming active session
            if (saved) {
              saveLocalSession(saved);
              setRestoredSession(saved);
              setSessionId(saved.id);
              setAnswers(saved.answers || {});
              setInitialIndex(Math.max(0, Math.min(saved.current_index || 0, fetchedQuestions.length - 1)));
              setTimeSpentSeconds(saved.time_spent_seconds || 0);
              setElapsedSeconds(saved.time_spent_seconds || 0);

              if (saved.is_completed) {
                setCompleted(true);
                window.scrollTo({ top: 0, left: 0 });
                if (claimCompletedLocal) {
                  try {
                    const { data: authData } = await createClient().auth.getUser();
                    if (authData.user && saved.cloud_status !== "saved") {
                      await claimCompletedPracticeSession(saved.id, fetchedQuestions);
                      trackLearningEvent("practice_guest_saved", { origin: saved.filters.origin, question_count: fetchedQuestions.length }, saved.id);
                    }
                    if (authData.user) {
                      const cleanUrl = new URL(window.location.href);
                      cleanUrl.searchParams.delete("claim");
                      cleanUrl.searchParams.set("analysis", "true");
                      // This is a query-only cleanup; the same completed debrief stays visible.
                      window.history.replaceState(null, "", `${cleanUrl.pathname}${cleanUrl.search}`);
                    }
                  } catch {
                    if (!cancelled) setClaimError(true);
                  }
                }
              } else {
                trackLearningEvent("practice_resume", { mode: saved.mode, position: saved.current_index, origin }, `${saved.id}:${saved.updated_at}`);
              }
            } else {
              // Initialize a fresh session
              const newSess = await initializeSession({
                title: [subject, topic, subtopic].filter(Boolean).join(" › ") || exam || "Practice Session",
                mode,
                filters: parsedFilters,
                questions: fetchedQuestions,
              });
              if (!cancelled) {
                setRestoredSession(null);
                setAnswers({});
                setInitialIndex(0);
                setSessionId(newSess.id);
                trackLearningEvent("practice_start", { mode, origin, question_count: fetchedQuestions.length }, newSess.id);
              }
            }
          }
        } else if (!cancelled) {
          throw new Error(exactQuestionId ? "This linked PYQ is unavailable or under review. Return to the edition or try again later." : "Could not load session questions. Please try again.");
        }
      } catch (err) {
        if (!cancelled) {
          setQuestions(null);
          setError(err instanceof Error ? err.message : "Could not restore your session.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const start = window.setTimeout(() => { void loadSessionAndQuestions(); }, 0);
    return () => {
      cancelled = true;
      window.clearTimeout(start);
    };
  }, [
    exactQuestionId,
    returnTo,
    router,
    exam,
    year,
    cycle,
    subject,
    topic,
    subtopic,
    difficulty,
    intelligenceOnly,
    limit,
    resume,
    specificIds,
    resumeSessionId,
    analysis,
    mode,
    origin,
    isPyqPilot,
    parsedFilters,
  ]);

  useEffect(() => {
    if (!sessionId || completed || savingCompletion) return;
    const base = getLocalSession()?.time_spent_seconds || 0;
    elapsedBaseRef.current = base;
    const started = Date.now();
    startTimeRef.current = started;
    const persist = (flush = false) => {
      if (getLocalSession()?.id === sessionId) persistPracticeTiming(sessionId, {
        time_spent_seconds: base + Math.round((Date.now() - started) / 1000),
      }, flush);
    };
    const flush = () => persist(true);
    const onVisibilityChange = () => { if (document.visibilityState === "hidden") flush(); };
    const tick = window.setInterval(() => setElapsedSeconds(base + Math.round((Date.now() - started) / 1000)), 1000);
    const timer = window.setInterval(() => persist(), 5000);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      window.clearInterval(tick);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      flush();
    };
  }, [sessionId, completed, savingCompletion]);

  return (
    <div>
      {sessionId && <PracticePersistenceStatus questions={questions || []} quietGuest={isPyqPilot} />}
      {/* Back Navigation Bar & Session Breadcrumb */}
      {!completed && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200/80">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-blue-700 transition active:scale-95"
            aria-label={backLabel}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>{backLabel}</span>
          </Link>

          <div className="text-right">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {sessionMode === "instant" ? "Targeted Practice" : "Timed Practice"}
            </span>
            <h1 className="text-xs sm:text-sm font-bold text-slate-900 truncate max-w-xs sm:max-w-md">
              {filterLabel}
            </h1>
          </div>
        </div>
      )}

      {/* Content Player */}
      {loading && <SessionSkeleton />}
      {!loading && error && (
        <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          <p>{error}</p>
          <Link href={backHref} className="mt-3 inline-block font-bold underline">Return to Practice</Link>
        </div>
      )}
      {!loading && questions?.length === 0 && <EmptyState returnUrl={backHref} />}
      {!loading && questions && questions.length > 0 && !completed && (
        <QuestionPlayer
          key={sessionId}
          questions={questions}
          mode={sessionMode}
          sessionId={sessionId}
          initialIndex={initialIndex}
          initialAnswers={answers}
          initialCheckedIds={restoredSession?.checked_ids || []}
          initialMarkedIds={restoredSession?.marked_for_review_ids || []}
          elapsedSeconds={elapsedSeconds}
          disabled={savingCompletion}
          resolveAnswer={exactQuestionId ? async (question, selectedOption, seconds) => {
            let checked: PracticeQuestion | undefined;
            await recordQuestionAttempt({ question, selectedOption, isCorrect: false,
              sessionId, mode: "instant", timeTakenSeconds: seconds, reveal: true,
              onReveal: value => { checked = value; } });
            if (!checked) throw new Error("Exact answer unavailable");
            const answer = checked;
            setQuestions(previous => previous?.map(q => q.id === answer.id ? answer : q) ?? null);
            return answer;
          } : undefined}
          onComplete={async (completedAnswers) => {
            if (completionRef.current) return;
            completionRef.current = true;
            setSavingCompletion(true);
            setError(null);
            setAnswers(completedAnswers);
            const duration = Math.max(
              1,
              elapsedBaseRef.current + Math.round(
                (Date.now() - (startTimeRef.current || Date.now())) / 1000
              )
            );
            setTimeSpentSeconds(duration);

            if (sessionId) {
              try {
                await completePracticeSession({ sessionId, questions, answers: completedAnswers,
                  mode: sessionMode, timeSpentSeconds: duration });
              } catch (err) {
                setError(err instanceof Error ? err.message : "Could not save completion.");
                completionRef.current = false;
                setSavingCompletion(false);
                return;
              }
            }

            setCompleted(true);
            window.scrollTo({ top: 0, left: 0 });
            trackLearningEvent("practice_complete", { mode: sessionMode, duration, origin: restoredSession?.filters.origin || origin, question_count: questions.length }, sessionId);
            completionRef.current = false;
            setSavingCompletion(false);
          }}
        />
      )}

      {savingCompletion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm" role="status" aria-live="polite">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-7">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Finishing your session</h2>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Your answers are safe. We are saving the final attempt and preparing your analysis.
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-3 rounded-2xl bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-3 text-slate-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Final answers secured</span>
              </div>
              <div className="flex items-center gap-3 text-slate-800">
                <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                <span>Saving your attempt to the dashboard</span>
              </div>
              <div className="flex items-center gap-3 text-slate-500">
                <Sparkles className="h-4 w-4" />
                <span>Preparing accuracy, mistakes and next-best actions</span>
              </div>
            </div>
            <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-3/4 animate-pulse rounded-full bg-blue-600" />
            </div>
          </div>
        </div>
      )}

      {claimError && completed && (
        <div role="alert" className="relative z-10 mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          This set is still on this device. We could not confirm the account save.
          <button type="button" className="mt-2 flex min-h-11 scroll-mt-24 items-center font-bold underline" onClick={() => window.location.reload()}>Retry saving</button>
        </div>
      )}

      {/* Completion Debrief */}
      {completed && questions && (
        <FilteredAttemptDebrief
          questions={questions}
          answers={answers}
          sessionTitle={filterLabel}
          totalTimeSpentSeconds={timeSpentSeconds}
          questionTimes={getLocalSession()?.question_times || {}}
          guestSaveHref={claimError ? null : guestSaveHref}
          resultId={sessionId}
          onRetake={() => {
            if (sessionId) {
              clearLocalSession();
            }
            void initializeSession({ title: filterLabel, mode: sessionMode,
              filters: restoredSession?.filters || parsedFilters, questions }).then(next => {
                setSessionId(next.id);
              });
            setError(null);
            setCompleted(false);
            setAnswers({});
            setInitialIndex(0);
            setRestoredSession(null);
            startTimeRef.current = Date.now();
          }}
        />
      )}
    </div>
  );
}

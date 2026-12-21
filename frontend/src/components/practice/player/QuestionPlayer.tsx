"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  LayoutGrid,
  Bookmark,
  Clock3,
} from "lucide-react";
import type { PracticeQuestion, PlayerMode, OptionKey } from "@/lib/practice-types";
import { getCorrectKey, getOptions } from "@/lib/practice-types";
import ProgressHeader from "./ProgressHeader";
import QuestionCard from "./QuestionCard";
import AnswerReveal from "./AnswerReveal";
import { getLocalSession, recordQuestionAttempt, updateSessionProgress, persistPracticeTiming } from "@/lib/practice-session-client";
import { trackLearningEvent } from "@/lib/learning-events";

// ─── Props ───────────────────────────────────────────────────────────────────

export interface QuestionPlayerProps {
  questions: PracticeQuestion[];
  mode: PlayerMode;
  sessionId?: string;
  initialIndex?: number;
  initialAnswers?: Record<string, OptionKey>;
  initialCheckedIds?: string[];
  initialMarkedIds?: string[];
  elapsedSeconds?: number;
  disabled?: boolean;
  resolveAnswer?: (question: PracticeQuestion, selected: OptionKey, seconds: number) => Promise<PracticeQuestion>;
  onComplete?: (answers: Record<string, OptionKey>) => void | Promise<void>;
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function QuestionPlayer({
  questions,
  mode,
  sessionId,
  initialIndex = 0,
  initialAnswers = {},
  initialCheckedIds = [],
  initialMarkedIds = [],
  elapsedSeconds = 0,
  disabled = false,
  onComplete,
  resolveAnswer,
}: QuestionPlayerProps) {
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [resolved, setResolved] = useState<Record<string, PracticeQuestion>>({});
  // ── Session state ──────────────────────────────────────────────────────────
  const [currentIndex, setCurrentIndex] = useState(
    Math.min(initialIndex, Math.max(0, questions.length - 1))
  );
  /** question.id → chosen option key */
  const [answers, setAnswers] = useState<Record<string, OptionKey>>(initialAnswers);
  /** Set of question IDs whose answers have been revealed */
  const [revealed, setRevealed] = useState<Set<string>>(() => new Set(initialCheckedIds));
  const [markedIds, setMarkedIds] = useState<string[]>(initialMarkedIds);
  const checkedRef = useRef(new Set(initialCheckedIds));
  const navigationRef = useRef(false);
  const [showNavigator, setShowNavigator] = useState(false);
  const [checkedTimes, setCheckedTimes] = useState<Record<string, number>>(
    () => getLocalSession()?.question_times || {}
  );

  // Track per-question time
  const questionStartTimeRef = useRef<number>(0);
  const questionBaseTimeRef = useRef(0);

  useEffect(() => {
    if (disabled) return;
    questionStartTimeRef.current = Date.now();
    navigationRef.current = false;
    const questionId = questions[currentIndex]?.id;
    const base = getLocalSession()?.question_times?.[questionId] || 0;
    questionBaseTimeRef.current = base;
    const persist = (flush = false) => {
      if (!sessionId || !questionId || getLocalSession()?.id !== sessionId) return;
      const latest = getLocalSession()!;
      persistPracticeTiming(sessionId, { question_times: { ...latest.question_times,
        [questionId]: base + Math.round((Date.now() - questionStartTimeRef.current) / 1000) } }, flush);
    };
    const flush = () => persist(true);
    const onVisibilityChange = () => { if (document.visibilityState === "hidden") flush(); };
    const timer = window.setInterval(() => persist(), 5000);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      // Question changes are not page exits; persist locally without forcing a write.
      persist();
    };
  }, [currentIndex, questions, sessionId, disabled]);

  // ── Derived state ───────────────────────────────────────────────────────────
  const baseQuestion = questions[currentIndex];
  const question = resolved[baseQuestion?.id] || baseQuestion;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === questions.length - 1;
  const selectedOption = question ? answers[question.id] ?? null : null;
  const isRevealed = question ? revealed.has(question.id) : false;
  const hasAnswer = selectedOption !== null;

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleSelect = useCallback(
    (key: OptionKey) => {
      if (disabled || checking || !question || (mode === "instant" && isRevealed)) return;
      const nextAnswers = { ...answers, [question.id]: key };
      setAnswers(nextAnswers);

      if (sessionId) {
        updateSessionProgress(sessionId, {
          answers: nextAnswers,
          current_index: currentIndex,
        });
      }
    },
    [disabled, checking, question, mode, isRevealed, answers, sessionId, currentIndex]
  );

  const handleCheckAnswer = useCallback(async () => {
    if (disabled || checking || !question || !selectedOption || checkedRef.current.has(question.id)) return;
    checkedRef.current.add(question.id);
    trackLearningEvent("practice_check", { mode, question_id: question.id }, `${sessionId}:${question.id}`);

    const timeSpent = Math.max(
      1,
      questionBaseTimeRef.current + Math.round((Date.now() - (questionStartTimeRef.current || Date.now())) / 1000)
    );

    if (resolveAnswer) {
      setChecking(true);
      setCheckError(null);
      try {
        const checked = await resolveAnswer(question, selectedOption, timeSpent);
        if (checked.id !== question.id) throw new Error("Question mismatch");
        setResolved(prev => ({ ...prev, [question.id]: checked }));
      } catch {
        checkedRef.current.delete(question.id);
        setCheckError("Your answer could not be saved. Please check it again.");
        return;
      } finally { setChecking(false); }
    }
    const isCorrect = selectedOption === getCorrectKey(question);
    setCheckedTimes((prev) => ({ ...prev, [question.id]: timeSpent }));
    setRevealed((prev) => new Set(prev).add(question.id));

    // Record question-level attempt immediately into user_attempts
    if (!resolveAnswer) void recordQuestionAttempt({
      question,
      selectedOption,
      isCorrect,
      timeTakenSeconds: timeSpent,
      sessionId,
      mode,
    }).catch(() => { /* Persistence status shows the failure; retain the answer. */ });

    if (sessionId) {
      updateSessionProgress(sessionId, {
        current_index: currentIndex,
        answers: { ...answers, [question.id]: selectedOption },
        checked_ids: [...checkedRef.current],
      });
    }
  }, [disabled, checking, question, selectedOption, sessionId, mode, currentIndex, answers, resolveAnswer]);

  const handlePrev = useCallback(() => {
    if (disabled) return;
    const index = Math.max(0, currentIndex - 1);
    setCurrentIndex(index);
    if (sessionId) updateSessionProgress(sessionId, { current_index: index });
  }, [disabled, currentIndex, sessionId]);

  const handleNext = useCallback(() => {
    if (disabled || navigationRef.current) return;
    navigationRef.current = true;
    trackLearningEvent("practice_next", { mode, position: currentIndex }, `${sessionId}:${currentIndex}:next`);
    if (isLast) {
      void Promise.resolve(onComplete?.(answers)).finally(() => { navigationRef.current = false; });
    } else {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      if (sessionId) {
        updateSessionProgress(sessionId, { current_index: nextIdx });
      }
    }
  }, [disabled, mode, isLast, onComplete, answers, currentIndex, sessionId]);

  const handleSkip = useCallback(() => {
    if (disabled || checking || !question || navigationRef.current) return;
    navigationRef.current = true;

    const nextAnswers = { ...answers };
    delete nextAnswers[question.id];
    setAnswers(nextAnswers);
    if (sessionId) updateSessionProgress(sessionId, { answers: nextAnswers });

    if (isLast) {
      void Promise.resolve(onComplete?.(nextAnswers)).finally(() => { navigationRef.current = false; });
    } else {
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      if (sessionId) {
        updateSessionProgress(sessionId, { current_index: nextIdx });
      }
    }
  }, [disabled, checking, answers, isLast, onComplete, question, currentIndex, sessionId]);

  const handleJumpToQuestion = useCallback((index: number) => {
    if (!disabled && index >= 0 && index < questions.length) {
      setCurrentIndex(index);
      setShowNavigator(false);
      if (sessionId) updateSessionProgress(sessionId, { current_index: index });
    }
  }, [disabled, questions.length, sessionId]);

  const toggleReview = () => {
    if (disabled || checking || !question) return;
    const next = markedIds.includes(question.id)
      ? markedIds.filter(id => id !== question.id) : [...markedIds, question.id];
    setMarkedIds(next);
    if (sessionId) updateSessionProgress(sessionId, { marked_for_review_ids: next });
  };

  // ── Mode-specific nav logic ─────────────────────────────────────────────────
  const showCheckAnswerCTA = mode === "instant" && hasAnswer && !isRevealed;
  const showNextCTA = mode === "instant" ? isRevealed : hasAnswer;
  const nextLabel = isLast
    ? mode === "attempt"
      ? "Finish Mock Paper"
      : "Finish Practice Session"
    : "Next Question";
  const showSkip = mode === "attempt" || (mode === "instant" && !isRevealed && !hasAnswer);
  const skipLabel = isLast ? "Skip & Finish" : "Skip Question";

  // ── Keyboard: 1-4 or A-D choose, Enter checks or continues, ←/→ move ──────
  useEffect(() => {
    if (!question) return;
    const available = new Set(getOptions(question).map((option) => option.key));
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.defaultPrevented) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      const key = event.key.toUpperCase();
      const byNumber = ({ "1": "A", "2": "B", "3": "C", "4": "D" } as Record<string, OptionKey>)[key];
      const option = byNumber ?? (available.has(key as OptionKey) ? (key as OptionKey) : undefined);
      if (option && available.has(option)) {
        event.preventDefault();
        handleSelect(option);
      } else if (event.key === "Enter" && !(target && target.tagName === "BUTTON")) {
        if (showCheckAnswerCTA) { event.preventDefault(); void handleCheckAnswer(); }
        else if (showNextCTA) { event.preventDefault(); handleNext(); }
      } else if (event.key === "ArrowLeft" && !isFirst) {
        handlePrev();
      } else if (event.key === "ArrowRight" && showNextCTA && !isLast) {
        handleNext();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question, handleSelect, handleCheckAnswer, handleNext, handlePrev, showCheckAnswerCTA, showNextCTA, isFirst, isLast]);

  // ── Guard ───────────────────────────────────────────────────────────────────
  if (!question) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center rounded-3xl border border-dashed border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-500 font-semibold">No questions available in this session.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5 pb-[calc(8rem+env(safe-area-inset-bottom))] lg:pb-0">
      {/* Top Header: Progress & Navigator Trigger */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex-1">
          <ProgressHeader
            current={currentIndex + 1}
            total={questions.length}
            mode={mode}
          />
        </div>

        <button
          type="button"
          onClick={() => setShowNavigator((prev) => !prev)}
          className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
            showNavigator
              ? "border-blue-600 bg-blue-50 text-blue-700 shadow-2xs"
              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
          aria-label="Toggle Question Navigator"
        >
          <LayoutGrid className="h-4 w-4" />
          <span className="hidden sm:inline">Question Grid</span>
        </button>
      </div>

      {mode === "attempt" && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600" role="timer" aria-label="Elapsed practice time">
            <Clock3 className="h-4 w-4" />
            <span className="font-mono tabular-nums">{Math.floor(elapsedSeconds / 60).toString().padStart(2, "0")}:{(elapsedSeconds % 60).toString().padStart(2, "0")}</span>
          </span>
          <button type="button" onClick={toggleReview} disabled={disabled} aria-pressed={markedIds.includes(question.id)} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3 text-xs font-bold text-violet-700 disabled:opacity-50">
            <Bookmark className="h-4 w-4" />{markedIds.includes(question.id) ? "Marked for Review" : "Mark for Review"}
          </button>
        </div>
      )}

      {/* Question Navigator Grid Drawer */}
      {showNavigator && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="mb-3 flex flex-wrap gap-2 items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Jump to Question ({questions.length} Total)
            </span>
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 flex-wrap">
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Correct
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Incorrect
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" /> Current
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-200" /> Unanswered
              </span>
              {mode === "attempt" && <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-full bg-violet-500" />Marked ({markedIds.length})</span>}
            </div>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2 max-h-48 overflow-y-auto p-1">
            {questions.map((q, idx) => {
              const qAns = answers[q.id];
              const qRev = revealed.has(q.id);
              const qCorrectKey = getCorrectKey(q);
              const isQCorrect = qRev && qAns && qAns === qCorrectKey;
              const isQIncorrect = qRev && qAns && qAns !== qCorrectKey;
              const isCurrent = idx === currentIndex;

              let btnStyle = "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100";
              if (markedIds.includes(q.id)) {
                btnStyle = "border-violet-400 bg-violet-100 text-violet-900 font-bold";
              } else if (isCurrent) {
                btnStyle = "border-blue-600 bg-blue-600 text-white font-black shadow-2xs ring-2 ring-blue-300";
              } else if (isQCorrect) {
                btnStyle = "border-emerald-300 bg-emerald-100 text-emerald-900 font-bold";
              } else if (isQIncorrect) {
                btnStyle = "border-rose-300 bg-rose-100 text-rose-900 font-bold";
              } else if (qAns) {
                btnStyle = "border-blue-200 bg-blue-50 text-blue-800 font-bold";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => handleJumpToQuestion(idx)}
                  aria-label={`Question ${idx + 1}${markedIds.includes(q.id) ? ", marked for review" : ""}`}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`flex h-9 items-center justify-center rounded-xl border text-xs transition active:scale-95 cursor-pointer ${btnStyle}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {checkError && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">{checkError}</p>}
      {/* Question Card + Options */}
      <QuestionCard
        question={question}
        questionNumber={currentIndex + 1}
        selectedOption={selectedOption}
        revealed={isRevealed}
        onSelect={handleSelect}
        disabled={disabled || checking}
      />

      {/* Answer Reveal (Instant / Learning Mode) */}
      {mode === "instant" && (
        <AnswerReveal
          key={question.id}
          question={question}
          selectedOption={selectedOption}
          visible={isRevealed}
          timeSpentSeconds={checkedTimes[question.id] ?? getLocalSession()?.question_times?.[question.id] ?? null}
        />
      )}

      {/* Sticky Bottom Navigation Row */}
      <div data-session-actions className="sticky bottom-0 lg:bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:p-4 sm:pb-[calc(1rem+env(safe-area-inset-bottom))] lg:pb-4 shadow-lg backdrop-blur-md">
        {/* Previous Button (Always enabled for earlier questions) */}
        <button
          type="button"
          onClick={handlePrev}
          disabled={isFirst || disabled || checking}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {/* Action CTAs */}
        <div className="flex flex-wrap items-center justify-end gap-2">
          {/* Check Answer CTA (Prominent and clear) */}
          {showCheckAnswerCTA && (
            <button
              type="button"
              onClick={handleCheckAnswer}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-black text-white shadow-md shadow-blue-600/25 transition hover:bg-blue-500 active:scale-95 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{checking ? "Saving answer…" : "Check Answer"}</span>
            </button>
          )}

          {/* Skip CTA */}
          {showSkip && (
            <button
              type="button"
              onClick={handleSkip}
              disabled={checking || disabled}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-600 shadow-2xs transition hover:bg-slate-100 active:scale-95 cursor-pointer"
            >
              {skipLabel}
            </button>
          )}

          {/* Next / Finish CTA */}
          {showNextCTA && (
            <button
              type="button"
              onClick={handleNext}
              disabled={checking || disabled}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 sm:px-6 py-2.5 text-xs sm:text-sm font-black text-white shadow-md transition hover:bg-slate-800 active:scale-95 cursor-pointer"
            >
              <span>{nextLabel}</span>
              {!isLast && <ChevronRight className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
      <p className="mt-3 hidden text-center text-[11px] text-slate-400 sm:block" aria-hidden>
        Keys: <kbd className="font-mono">1–4</kbd> choose · <kbd className="font-mono">Enter</kbd> {mode === "instant" ? "check / next" : "next"} · <kbd className="font-mono">←</kbd> <kbd className="font-mono">→</kbd> move
      </p>
    </div>
  );
}

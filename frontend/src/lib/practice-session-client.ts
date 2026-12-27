// ─────────────────────────────────────────────────────────────────────────────
// Practice Session Client & Attempt Persistence (practice-session-client.ts)
// Seamless synchronization between client player, localStorage, and Supabase.
// ─────────────────────────────────────────────────────────────────────────────

import type { OptionKey, PracticeQuestion } from "./practice-types";
import type { QuestionSetFilters } from "./question-filters";

export interface ActivePracticeSession {
  id: string;
  server_id?: string;
  creation_id?: string;
  checked_ids?: string[];
  marked_for_review_ids?: string[];
  question_times?: Record<string, number>;
  saved_attempts?: Record<string, OptionKey>;
  revision?: number;
  cloud_status?: "local" | "saving" | "saved" | "error";
  pending_attempts?: Record<string, { selectedOption: OptionKey; timeTakenSeconds?: number }>;
  submission_pending?: boolean;
  submission_requested_at?: string;
  title: string;
  mode: "instant" | "attempt" | "full_paper";
  filters: Partial<QuestionSetFilters>;
  question_ids: string[];
  current_index: number;
  answers: Record<string, OptionKey>;
  is_completed: boolean;
  total_questions: number;
  correct_count: number;
  incorrect_count: number;
  time_spent_seconds: number;
  started_at: string;
  updated_at: string;
}

const LOCAL_ACTIVE_SESSION_KEY = "dp_active_practice_session_v1";
export const LOCAL_SESSION_PREFIX = "dp_practice_session_v1:";
export const PRACTICE_SESSION_UPDATED_EVENT = "dp_practice_session_updated";
const progressWrites = new Map<string, Promise<void>>();
// Both elapsed-time and per-question clocks share one cloud write budget.
// The device continues to checkpoint every five seconds; meaningful answer,
// navigation and finalization writes are never throttled.
export const PRACTICE_TIMING_SYNC_MS = 30_000;
let lastProgressSync: { id: string; at: number } | undefined;
let dirtyTimingId: string | undefined;

const creations = new Map<string, Promise<string | null>>();
const failedSessions = new Set<string>();
const completionWrites = new Map<string, Promise<void>>();
const finalizingSessions = new Set<string>();
const inFlightAttempts = new Map<string, Promise<void>>();
const failedAttempts = new Map<string, Map<string, Parameters<typeof recordQuestionAttempt>[0]>>();

function setCloudStatus(id: string, status: ActivePracticeSession["cloud_status"]) {
  if (status === "error") failedSessions.add(id);
  const latest = getLocalSession();
  if (latest?.id === id) saveLocalSession({ ...latest,
    cloud_status: failedSessions.has(id) ? "error" : status });
}

function progressMetadata(session: ActivePracticeSession) {
  return {
    checked_ids: session.checked_ids || [],
    marked_for_review_ids: session.marked_for_review_ids || [],
    question_times: session.question_times || {},
  };
}

async function resolveCloudId(id?: string): Promise<string | null> {
  if (!id) return null;
  const pending = creations.get(id);
  if (pending) return pending;
  const latest = getLocalSession();
  if (latest?.id === id) {
    if (latest.server_id) return latest.server_id;
    if (latest.cloud_status === "local") return null;
  }
  if (id.startsWith("sess_") || id.startsWith("guest_")) {
    throw new Error("Session is only on this device; cloud creation failed.");
  }
  return id;
}

/**
 * Initializes a new practice session locally and triggers backend persistence.
 */
export async function initializeSession(params: {
  title: string;
  mode: "instant" | "attempt" | "full_paper";
  filters: Partial<QuestionSetFilters>;
  questions: PracticeQuestion[];
}): Promise<ActivePracticeSession> {
  const session: ActivePracticeSession = {
    id: `sess_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    creation_id: crypto.randomUUID(),
    checked_ids: [],
    marked_for_review_ids: [],
    question_times: {},
    saved_attempts: {},
    title: params.title,
    mode: params.mode,
    filters: params.filters,
    question_ids: params.questions.map((q) => q.id),
    current_index: 0,
    answers: {},
    is_completed: false,
    total_questions: params.questions.length,
    correct_count: 0,
    incorrect_count: 0,
    time_spent_seconds: 0,
    started_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  saveLocalSession(session);

  startCloudCreation(session);
  return session;
}

function startCloudCreation(session: ActivePracticeSession): Promise<string | null> {
  setCloudStatus(session.id, "saving");
  const creation = (async () => {
    const res = await fetch("/api/practice/session", {
      method: "POST", headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ creation_id: session.creation_id, title: session.title, mode: session.mode,
        filters: session.filters, question_ids: session.question_ids,
        total_questions: session.total_questions }),
    });
    if (!res.ok) throw new Error("Session creation failed");
    const data = await res.json();
    if (data.guest) { setCloudStatus(session.id, "local"); return null; }
    if (!data.session?.id || data.session.id.startsWith("sess_")) {
      throw new Error("Session creation was not confirmed");
    }
    const latest = getLocalSession();
    if (latest?.id === session.id) {
      saveLocalSession({ ...latest, server_id: data.session.id });
      updateSessionProgress(latest.id, {
        current_index: latest.current_index, answers: latest.answers,
        is_completed: latest.is_completed, correct_count: latest.correct_count,
        incorrect_count: latest.incorrect_count, time_spent_seconds: latest.time_spent_seconds,
      });
    }
    return data.session.id as string;
  })();
  creations.set(session.id, creation);
  // Keep the result available to attempts started before or after a session switch.
  // Bound memory without dropping unresolved creates.
  void creation.catch(() => setCloudStatus(session.id, "error"));
  if (creations.size > 100) {
    const oldest = creations.keys().next().value;
    if (oldest) void creations.get(oldest)?.then(() => creations.delete(oldest), () => creations.delete(oldest));
  }

  return creation;
}

/**
 * Records an individual question attempt immediately at interaction time.
 */
export function recordQuestionAttempt(params: {
  question: PracticeQuestion;
  selectedOption: OptionKey;
  isCorrect: boolean;
  timeTakenSeconds?: number;
  sessionId?: string;
  mode?: string;
  reveal?: boolean;
  onReveal?: (question: PracticeQuestion) => void;
}): Promise<void> {
  const key = `${params.sessionId || "standalone"}:${params.question.id}:${params.selectedOption}`;
  const pending = inFlightAttempts.get(key);
  if (pending) return pending;
  const local = getLocalSession();
  if (!params.reveal && local && local.id === params.sessionId && local.saved_attempts?.[params.question.id] === params.selectedOption) return Promise.resolve();
  const write = persistQuestionAttempt(params);
  inFlightAttempts.set(key, write);
  void write.then(() => inFlightAttempts.delete(key), () => inFlightAttempts.delete(key));
  return write;
}

async function persistQuestionAttempt(params: Parameters<typeof recordQuestionAttempt>[0]): Promise<void> {
  const local = getLocalSession();
  if (local && local.id === params.sessionId) saveLocalSession({ ...local,
    pending_attempts: { ...local.pending_attempts, [params.question.id]: {
      selectedOption: params.selectedOption, timeTakenSeconds: params.timeTakenSeconds,
    } } });
  // Notify local listeners once per logical check, never again for a retry.
  if (!params.reveal && typeof window !== "undefined" && !local?.pending_attempts?.[params.question.id]) {
    window.dispatchEvent(
      new CustomEvent("dp_question_attempted", {
        detail: {
          question_id: params.question.id,
          selected_option: params.selectedOption,
          is_correct: params.isCorrect,
          timestamp: Date.now(),
        },
      })
    );
  }

  try {
    const cloudId = await resolveCloudId(params.sessionId);
    const response = cloudId || !params.sessionId ? await fetch("/api/practice/attempt", {
      method: "POST", headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({ question_id: params.question.id, content_version: params.question.content_version,
        selected_option: params.selectedOption, is_correct: params.isCorrect,
        time_taken: params.timeTakenSeconds || 0, session_id: cloudId || undefined,
        mode: params.mode || "instant", reveal: params.reveal === true }),
    }) : null;
    if (!response) {
      // Device-only/guest progress is not a cloud-saved attempt. Keep it in
      // pending_attempts so a later sign-in/claim can replay it into user_attempts.
      // Marking it as saved here would make completion incorrectly skip persistence.
      return;
    }
    if (!response.ok) {
      // The session was already submitted; its finalized answer set is authoritative,
      // so a late progress write is superseded rather than failed.
      if (response.status === 409 && !params.reveal) {
        const rejected = await response.json().catch(() => null);
        if (rejected?.code === "SESSION_COMPLETED") {
          if (params.sessionId) failedAttempts.get(params.sessionId)?.delete(params.question.id);
          acknowledgeAttempt(params);
          return;
        }
      }
      throw new Error("Attempt persistence failed");
    }
    const result = await response.json();
    if (cloudId && result.guest) throw new Error("Sign in again to save your attempt.");
    if (!result.guest && result.persisted !== true) throw new Error("Attempt save was not confirmed");
    if (params.sessionId) failedAttempts.get(params.sessionId)?.delete(params.question.id);
    if (params.reveal) {
      if (!result.question || result.question.id !== params.question.id) throw new Error("Exact question reveal unavailable");
      params.onReveal?.(result.question);
      window.dispatchEvent(new CustomEvent("dp_question_attempted", { detail: {
        question_id: params.question.id, selected_option: params.selectedOption,
        is_correct: result.attempt.is_correct, timestamp: Date.now(),
      } }));
    }
    acknowledgeAttempt(params);
  } catch (error) {
    if (params.sessionId) {
      const pending = failedAttempts.get(params.sessionId) || new Map();
      pending.set(params.question.id, params);
      failedAttempts.set(params.sessionId, pending);
      setCloudStatus(params.sessionId, "error");
    }
    throw error;
  }
}

function acknowledgeAttempt(params: Parameters<typeof recordQuestionAttempt>[0]) {
  const latest = getLocalSession();
  if (latest?.id !== params.sessionId || !latest) return;
  const pending = { ...latest.pending_attempts };
  if (pending[params.question.id]?.selectedOption === params.selectedOption) delete pending[params.question.id];
  saveLocalSession({ ...latest, pending_attempts: pending,
    saved_attempts: { ...latest.saved_attempts, [params.question.id]: params.selectedOption } });
}

/** Save clock-only progress locally, sharing a conservative cloud checkpoint cadence.
 *  Flush on leaving the page; do not change the revision of a pending answer write.
 */
export function persistPracticeTiming(
  sessionId: string,
  update: Pick<Partial<ActivePracticeSession>, "time_spent_seconds" | "question_times">,
  flush = false,
): void {
  const current = getLocalSession();
  if (!current || current.id !== sessionId || current.is_completed ||
      current.submission_pending || finalizingSessions.has(sessionId)) return;

  const changed = (update.time_spent_seconds !== undefined &&
    update.time_spent_seconds !== current.time_spent_seconds) ||
    (update.question_times !== undefined &&
      Object.entries(update.question_times).some(([id, seconds]) => seconds !== current.question_times?.[id]));
  if (changed) {
    saveLocalSession({ ...current, ...update, updated_at: new Date().toISOString() });
    dirtyTimingId = sessionId;
  }
  if (dirtyTimingId !== sessionId || current.cloud_status === "local") return;
  if (flush || lastProgressSync?.id !== sessionId ||
      Date.now() - lastProgressSync.at >= PRACTICE_TIMING_SYNC_MS) {
    // This sends a full current snapshot, including both clocks and any answers.
    updateSessionProgress(sessionId, {});
  }
}

/**
 * Updates session progress locally and asynchronously to the server.
 */
export function updateSessionProgress(
  sessionId: string,
  update: {
    current_index?: number;
    answers?: Record<string, OptionKey>;
    is_completed?: boolean;
    correct_count?: number;
    incorrect_count?: number;
    time_spent_seconds?: number;
    checked_ids?: string[];
    marked_for_review_ids?: string[];
    question_times?: Record<string, number>;
  }
): void {
  // Timer/player snapshots must not supersede the final completion snapshot.
  if (finalizingSessions.has(sessionId) && update.is_completed !== true) return;
  const current = getLocalSession();
  if (current && current.id === sessionId) {
    const updated: ActivePracticeSession = {
      ...current,
      ...update,
      // A cloud completion is only visible locally after the final response.
      is_completed: update.is_completed && current.cloud_status !== "local" ? false : update.is_completed ?? current.is_completed,
      revision: (current.revision || 0) + 1,
      answers: update.answers !== undefined ? { ...update.answers } : current.answers,
      updated_at: new Date().toISOString(),
    };
    saveLocalSession(updated);

    // Wait for background creation before using a local-only ID on the server.
    if (current.cloud_status === "local" || (!current.server_id && sessionId.startsWith("sess_"))) return;
    const serverId = current.server_id || sessionId;
    lastProgressSync = { id: sessionId, at: Date.now() };
    if (dirtyTimingId === sessionId) dirtyTimingId = undefined;
    const payload = {
      session_id: serverId,
      current_index: updated.current_index,
      answers: updated.answers,
      is_completed: update.is_completed ?? updated.is_completed,
      correct_count: updated.correct_count,
      incorrect_count: updated.incorrect_count,
      time_spent_seconds: updated.time_spent_seconds,
      filters: { ...updated.filters, progress: progressMetadata(updated) },
    };
    setCloudStatus(sessionId, "saving");
    // Serialize snapshots so an older network response cannot regress saved progress.
    const write = (progressWrites.get(serverId) || Promise.resolve()).catch(() => {}).then(async () => {
      // While offline, keep only the newest queued snapshot instead of replaying
      // every timer tick through a separate network timeout.
      const queuedSession = getLocalSession();
      if (queuedSession?.id === sessionId && queuedSession.revision !== updated.revision) return;
      const response = await fetch("/api/practice/session", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(15000),
        keepalive: true,
      });
      if (!response.ok) throw new Error("Session progress save failed");
      const result = await response.json();
      if (result.guest || result.success !== true || result.session?.id !== serverId) {
        throw new Error("Cloud progress save was not confirmed. Sign in again if your session expired.");
      }
      const latest = getLocalSession();
      if (latest?.id === sessionId && latest.revision === updated.revision && progressWrites.get(serverId) === write) {
        if (update.is_completed) saveLocalSession({ ...latest, is_completed: true });
        if (!Object.keys(latest.pending_attempts || {}).length) {
          failedSessions.delete(sessionId);
          setCloudStatus(sessionId, "saved");
        }
      }
    });
    void write.catch(() => setCloudStatus(sessionId, "error"));
    progressWrites.set(serverId, write);
    void write.then(() => {
      if (progressWrites.get(serverId) === write) progressWrites.delete(serverId);
    }, () => { /* Keep the rejected write so completion cannot claim success. */ });
  }
}

/** Retry retained attempts and the latest full snapshot, including failed creation. */
export async function retryPracticePersistence(questions: PracticeQuestion[] = []): Promise<void> {
  let session = getLocalSession();
  if (!session) return;
  if (!session.server_id && session.id.startsWith("sess_") && session.cloud_status !== "local") {
    session = { ...session, creation_id: session.creation_id || crypto.randomUUID() };
    saveLocalSession(session);
    const pending = creations.get(session.id);
    try { await pending; } catch { creations.delete(session.id); }
    if (!getLocalSession()?.server_id) await startCloudCreation(session);
  }
  for (const [questionId, attempt] of Object.entries(getLocalSession()?.pending_attempts || {})) {
    const question = questions.find(q => q.id === questionId);
    if (!question) throw new Error("Load your saved questions to retry the pending answers.");
    await recordQuestionAttempt({ question, ...attempt, sessionId: session.id, mode: session.mode,
      isCorrect: attempt.selectedOption === question.final_opt });
  }
  const latest = getLocalSession();
  if (latest?.id !== session.id) throw new Error("The active session changed.");
  updateSessionProgress(session.id, {});
  const cloudId = await resolveCloudId(session.id);
  if (cloudId) await progressWrites.get(cloudId);
}

/** Claim a completed local drill after an explicit sign-in return. The server
 * assigns the attempt to the signed-in user and scores the original question set. */
export async function claimCompletedPracticeSession(sessionId: string, questions: PracticeQuestion[]): Promise<void> {
  const session = getLocalSession();
  if (session?.id !== sessionId || !session.is_completed) throw new Error("Completed guest set not found.");
  if (session.cloud_status === "saved") return;
  const restored = restoreQuestionOrder(session.question_ids, questions);
  try {
    if (!session.server_id) {
      const pending = creations.get(sessionId);
      const existing = pending ? await pending.catch(() => null) : null;
      const active = getLocalSession();
      if (active?.id !== sessionId) throw new Error("The active session changed.");
      if (!existing && !active.server_id) {
        const snapshot = { ...active, creation_id: active.creation_id || crypto.randomUUID() };
        saveLocalSession(snapshot);
        if (!await startCloudCreation(snapshot)) throw new Error("Sign in again to save this set.");
      }
    }
    await completePracticeSession({ sessionId, questions: restored, answers: session.answers || {},
      mode: session.mode, timeSpentSeconds: session.time_spent_seconds || 1 });
    if (getLocalSession()?.cloud_status !== "saved") throw new Error("Account save was not confirmed.");
  } catch (error) {
    const active = getLocalSession();
    if (active?.id === sessionId && active.cloud_status !== "saved") {
      saveLocalSession({ ...active, is_completed: true, submission_pending: false, cloud_status: "local" });
    }
    throw error;
  }
}

/** Wait for creation and all queued progress before claiming completion. */
export function completePracticeSession(params: {
  sessionId: string; questions: PracticeQuestion[]; answers: Record<string, OptionKey>;
  mode: "instant" | "attempt" | "full_paper"; timeSpentSeconds: number;
}): Promise<void> {
  const pending = completionWrites.get(params.sessionId);
  if (pending) return pending;
  // Freeze all ordinary timer/player snapshots before the final device snapshot is
  // captured. This prevents a late progress tick from superseding the submitted paper.
  finalizingSessions.add(params.sessionId);
  const completion = persistCompletion(params);
  completionWrites.set(params.sessionId, completion);
  void completion.then(
    () => {
      completionWrites.delete(params.sessionId);
      finalizingSessions.delete(params.sessionId);
    },
    () => {
      completionWrites.delete(params.sessionId);
      finalizingSessions.delete(params.sessionId);
    }
  );
  return completion;
}

async function persistCompletion(params: {
  sessionId: string; questions: PracticeQuestion[]; answers: Record<string, OptionKey>;
  mode: "instant" | "attempt" | "full_paper"; timeSpentSeconds: number;
}): Promise<void> {
  const localSnapshot = getLocalSession();
  if (localSnapshot?.id !== params.sessionId) {
    throw new Error("The active session changed; completion was not saved.");
  }

  const correctCount = params.questions.filter(q => params.answers[q.id] === q.final_opt).length;
  const incorrectCount = params.questions.filter(q => params.answers[q.id] && params.answers[q.id] !== q.final_opt).length;
  const frozenSnapshot: ActivePracticeSession = {
    ...localSnapshot,
    answers: { ...params.answers },
    correct_count: correctCount,
    incorrect_count: incorrectCount,
    time_spent_seconds: params.timeSpentSeconds,
    submission_pending: true,
    submission_requested_at: localSnapshot.submission_requested_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  saveLocalSession(frozenSnapshot);

  const cloudId = await resolveCloudId(params.sessionId);
  if (getLocalSession()?.id !== params.sessionId) {
    throw new Error("The active session changed; completion was not saved.");
  }

  // Guest/device-only sessions complete locally. Authenticated sessions use one
  // finalization request that persists every answer and closes the session server-side.
  if (!cloudId) {
    saveLocalSession({
      ...frozenSnapshot,
      is_completed: true,
      submission_pending: false,
      cloud_status: "local",
    });
    return;
  }

  // A previously queued progress PATCH may still be in flight. It is safe to ignore
  // its failure because the final snapshot below supersedes it, but let it settle so
  // it cannot race and reopen the session after finalization.
  await progressWrites.get(cloudId)?.catch(() => {});
  progressWrites.delete(cloudId);

  const latest = getLocalSession();
  if (latest?.id !== params.sessionId) {
    throw new Error("The active session changed; completion was not saved.");
  }

  const response = await fetch("/api/practice/finalize", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(20000),
    body: JSON.stringify({
      session_id: cloudId,
      answers: params.answers,
      time_spent_seconds: params.timeSpentSeconds,
      question_times: latest.question_times || {},
      current_index: latest.current_index,
      mode: params.mode,
    }),
  });
  if (!response.ok) throw new Error("Final submission could not be confirmed.");
  const result = await response.json();
  if (result.guest || result.persisted !== true || result.session?.id !== cloudId) {
    throw new Error("Final submission could not be confirmed. Sign in again if your session expired.");
  }

  failedAttempts.delete(params.sessionId);
  failedSessions.delete(params.sessionId);
  const confirmed = getLocalSession();
  if (confirmed?.id === params.sessionId) {
    saveLocalSession({
      ...confirmed,
      answers: { ...params.answers },
      correct_count: correctCount,
      incorrect_count: incorrectCount,
      time_spent_seconds: params.timeSpentSeconds,
      pending_attempts: {},
      saved_attempts: { ...confirmed.saved_attempts, ...params.answers },
      is_completed: true,
      submission_pending: false,
      cloud_status: "saved",
    });
  }
}

/** Restore the requested saved session before any question query is issued. */
export function latestSessionSnapshot(snapshot: ActivePracticeSession): ActivePracticeSession {
  const latest = getLocalSession();
  // A restore can wait for ownership and question reads while creation/progress
  // completes. Never replace that newer device snapshot with the earlier read.
  return latest?.id === snapshot.id &&
    (latest.revision || 0) >= (snapshot.revision || 0) &&
    latest.updated_at >= snapshot.updated_at ? latest : snapshot;
}

export async function loadResumeSession(
  sessionId?: string,
  options: { allowCompleted?: boolean } = {}
): Promise<ActivePracticeSession> {
  const allowCompleted = options.allowCompleted === true;
  let session = getLocalSession();
  if (sessionId && session?.id !== sessionId && session?.server_id !== sessionId) {
    try {
      const archived = localStorage.getItem(`${LOCAL_SESSION_PREFIX}${sessionId}`);
      if (archived) session = JSON.parse(archived) as ActivePracticeSession;
    } catch { /* Continue with the cloud lookup when no device snapshot is available. */ }
  }
  const cloudId = session?.server_id || (session?.id && /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(session.id) ? session.id : null);
  if (session && cloudId && (!sessionId || session.id === sessionId || cloudId === sessionId)) {
    const response = await fetch(
      `/api/practice/session?session_id=${encodeURIComponent(cloudId)}${allowCompleted ? "&include_completed=true" : ""}`,
      { cache: "no-store" }
    );
    if (!response.ok || !(await response.json()).activeSession) throw new Error("Saved session unavailable for this account.");
  }
  if (!session || (sessionId && session.id !== sessionId && session.server_id !== sessionId)) {
    const query = sessionId
      ? `?session_id=${encodeURIComponent(sessionId)}${allowCompleted ? "&include_completed=true" : ""}`
      : "";
    const response = await fetch(`/api/practice/session${query}`, { cache: "no-store" });
    if (!response.ok) throw new Error("Could not load your saved session. Please try again.");
    session = (await response.json()).activeSession;
  }
  if (!session || (!allowCompleted && session.is_completed) || !Array.isArray(session.question_ids) || !session.question_ids.length) {
    throw new Error("This saved session is no longer available. Return to Practice to start a new session.");
  }
  session = latestSessionSnapshot(session);
  return {
    ...session,
    checked_ids: session.checked_ids ?? session.filters?.progress?.checked_ids ?? [],
    ...(session.mode === "full_paper" || (session.mode === "attempt" && (session.marked_for_review_ids !== undefined || session.filters?.progress?.marked_for_review_ids !== undefined))
      ? {
          marked_for_review_ids:
            session.marked_for_review_ids ??
            session.filters?.progress?.marked_for_review_ids ??
            [],
        }
      : {}),
    question_times: session.question_times ?? session.filters?.progress?.question_times ?? {},
  };
}

/** Database order is irrelevant: a resume must retain the original question order. */
export function restoreQuestionOrder(ids: string[], questions: PracticeQuestion[]): PracticeQuestion[] {
  const byId = new Map(questions.map((question) => [question.id, question]));
  return ids.map((id) => {
    const question = byId.get(id);
    if (!question) throw new Error("Some saved questions are unavailable. Your saved progress has been preserved.");
    return question;
  });
}

export function saveLocalSession(session: ActivePracticeSession): void {
  if (typeof window === "undefined") return;
  try {
    // Back navigation to an earlier session must not lose unsaved device progress.
    localStorage.setItem(`${LOCAL_SESSION_PREFIX}${session.id}`, JSON.stringify(session));
    localStorage.setItem(LOCAL_ACTIVE_SESSION_KEY, JSON.stringify(session));
    window.dispatchEvent(
      new CustomEvent(PRACTICE_SESSION_UPDATED_EVENT, { detail: session })
    );
  } catch {
    // Ignore storage quota
  }
}

export function getLocalSession(sessionId?: string): ActivePracticeSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(sessionId ? `${LOCAL_SESSION_PREFIX}${sessionId}` : LOCAL_ACTIVE_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ActivePracticeSession;
  } catch {
    return null;
  }
}

/** An immediate next Drill must not race this tab's previous set save. */
export async function settleActiveDrillCreation(): Promise<void> {
  const session = getLocalSession();
  if (session?.id && session.mode !== "full_paper") {
    await creations.get(session.id)?.catch(() => null);
  }
}

export function clearLocalSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LOCAL_ACTIVE_SESSION_KEY);
    window.dispatchEvent(new CustomEvent(PRACTICE_SESSION_UPDATED_EVENT));
  } catch {
    // Ignore
  }
}

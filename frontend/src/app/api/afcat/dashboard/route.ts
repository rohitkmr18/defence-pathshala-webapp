import { NextResponse } from "next/server";
import { buildAfcatPerformanceV2 } from "@/lib/afcat/performance-v2";
import { loadPremiumMockInsights } from "@/lib/mock/learner-insights-server";
import { afcatMockLabel } from "@/lib/afcat/mock-labels";
import { afcatStagingAdmin, afcatStagingUser } from "@/lib/afcat/staging-server";
import {
  summarizeAfcatSections,
  summarizeAfcatTopics,
  type AfcatKey,
  type AfcatReviewItem,
  type AfcatSection,
} from "@/lib/afcat/results-analytics";

export const dynamic = "force-dynamic";

/**
 * Learner's AFCAT history across every submitted mock: scores, trend, section accuracy
 * and weakest topics. Answer keys are only read for SUBMITTED/EXPIRED sessions.
 */
export async function GET() {
  try {
    const user = await afcatStagingUser();
    if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    const db = afcatStagingAdmin();

    const premium = await loadPremiumMockInsights(db, user.id, { includeMistakes: false }).catch(() => null);
    const { data: sessions, error: se } = await db.from("afcat_sessions")
      .select("id,test_id,status,elapsed_seconds,started_at,finished_at")
      .eq("user_id", user.id).order("started_at", { ascending: false }).limit(50);
    if (se) throw se;
    const all = sessions ?? [];
    const done = all.filter((s) => s.status === "SUBMITTED" || s.status === "EXPIRED");
    const inProgress = all.find((s) => s.status === "IN_PROGRESS") ?? null;

    const testIds = [...new Set(all.map((s) => s.test_id))];
    const { data: tests, error: te } = testIds.length
      ? await db.from("afcat_tests").select("id,code,title,max_marks,duration_seconds").in("id", testIds)
      : { data: [], error: null };
    if (te) throw te;
    const testById = new Map((tests ?? []).map((t) => [t.id, t]));

    const doneIds = done.map((s) => s.id);
    const { data: results, error: re } = doneIds.length
      ? await db.from("afcat_session_results")
        .select("session_id,correct_count,incorrect_count,unanswered_count,score,max_marks,completed_at")
        .in("session_id", doneIds).eq("user_id", user.id)
      : { data: [], error: null };
    if (re) throw re;
    const resultBySession = new Map((results ?? []).map((r) => [r.session_id, r]));

    // Section / topic accuracy across all submitted attempts.
    const { data: items, error: ie } = doneIds.length
      ? await db.from("afcat_test_items").select("test_id,question_id,position").in("test_id", [...new Set(done.map((s) => s.test_id))])
      : { data: [], error: null };
    if (ie) throw ie;
    const questionIds = [...new Set((items ?? []).map((i) => i.question_id))];
    const { data: keys, error: ke } = questionIds.length
      ? await db.from("afcat_questions").select("id,section,topic,subtopic,difficulty,correct_option").in("id", questionIds)
      : { data: [], error: null };
    if (ke) throw ke;
    // PostgREST may cap each query at 1,000 rows. A 50-mock learner can
    // have 5,000 responses; batch eight full mocks to avoid silent truncation.
    const responses: { session_id: string; question_id: string; selected_option: string | null; time_spent_seconds: number | null }[] = [];
    for (let offset = 0; offset < doneIds.length; offset += 8) {
      const { data: page, error: ae } = await db.from("afcat_responses")
        .select("session_id,question_id,selected_option,time_spent_seconds")
        .in("session_id", doneIds.slice(offset, offset + 8)).eq("user_id", user.id);
      if (ae) throw ae;
      responses.push(...(page ?? []));
    }

    const keyById = new Map((keys ?? []).map((k) => [k.id, k]));
    const responseKey = (sessionId: string, questionId: string) => `${sessionId}:${questionId}`;
    const responseMap = new Map(responses.map((r) => [responseKey(r.session_id, r.question_id), r]));
    const review: AfcatReviewItem[] = [];
    // Finalized sessions without persisted results are excluded from score analytics.
    for (const session of done.filter((s) => resultBySession.has(s.id))) {
      for (const item of (items ?? []).filter((i) => i.test_id === session.test_id)) {
        const key = keyById.get(item.question_id);
        if (!key?.section || !key.correct_option) continue;
        const response = responseMap.get(responseKey(session.id, item.question_id));
        review.push({
          questionId: item.question_id, position: item.position,
          section: key.section as AfcatSection, topic: key.topic, subtopic: key.subtopic,
          difficulty: key.difficulty as AfcatReviewItem["difficulty"],
          selected: (response?.selected_option as AfcatKey | null) ?? null,
          correct: key.correct_option as AfcatKey, explanation: null,
          timeSpentSeconds: response?.time_spent_seconds ?? 0,
        });
      }
    }

    const attempts = done.map((s) => {
      const r = resultBySession.get(s.id);
      const t = testById.get(s.test_id);
      return {
        sessionId: s.id, testId: s.test_id, title: t ? afcatMockLabel(t.code, t.title) : "AFCAT mock", status: s.status,
        score: r?.score ?? null, maxMarks: r?.max_marks ?? t?.max_marks ?? 300,
        correct: r?.correct_count ?? 0, incorrect: r?.incorrect_count ?? 0, unanswered: r?.unanswered_count ?? 0,
        timeSeconds: s.elapsed_seconds ?? 0, // Legacy field retained; not reliable as question time.
        questionTimeSeconds: (() => {
          const assigned = new Set((items ?? []).filter((i) => i.test_id === s.test_id).map((i) => i.question_id));
          const times = responses.filter((response) => response.session_id === s.id && assigned.has(response.question_id))
            .map((response) => response.time_spent_seconds)
            .filter((seconds): seconds is number => typeof seconds === "number" && Number.isFinite(seconds) && seconds > 0);
          return times.length ? times.reduce((total, seconds) => total + Math.round(seconds), 0) : null;
        })(),
        completedAt: r?.completed_at ?? s.finished_at,
      };
    });
    const scored = attempts.filter((a) => a.score !== null);
    const topics = summarizeAfcatTopics(review).filter((t) => t.total >= 2)
      .sort((a, b) => b.marksLost - a.marksLost).slice(0, 6);

    return NextResponse.json({
      attempts,
      premiumMocks: premium?.premiumMocks.afcat,
      inProgress: inProgress ? { sessionId: inProgress.id, testId: inProgress.test_id, title: (() => { const t = testById.get(inProgress.test_id); return t ? afcatMockLabel(t.code, t.title) : "AFCAT mock"; })() } : null,
      bestScore: scored.length ? Math.max(...scored.map((a) => a.score as number)) : null,
      averageScore: scored.length ? Math.round(scored.reduce((s, a) => s + (a.score as number), 0) / scored.length) : null,
      sections: review.length ? summarizeAfcatSections(review) : [],
      weakTopics: topics,
      performanceV2: buildAfcatPerformanceV2(review, attempts.map((a) => ({
        sessionId: a.sessionId, title: a.title, status: a.status, completedAt: a.completedAt,
        score: a.score, maxMarks: a.maxMarks, correct: a.correct,
        incorrect: a.incorrect, unanswered: a.unanswered,
      }))),
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return NextResponse.json({ error: "AFCAT dashboard unavailable" }, { status: 503 });
  }
}

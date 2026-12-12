import { NextRequest, NextResponse } from "next/server";
import { paperTabDbValues, parseSeparatePaperTab } from "@/lib/exam-registry";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  deriveLearnerIntelligence,
  type LearnerAttempt,
  type LearnerQuestionMeta,
  type LearnerSession,
} from "@/lib/learner-intelligence";
import { istDay } from "@/lib/streak";
import { attachPremiumMockInsights } from "@/lib/mock/learner-insights";
import { loadPremiumMockInsights } from "@/lib/mock/learner-insights-server";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://afhwegrxnvgsqbqadvwr.supabase.co";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const PAGE_SIZE = 1000;

async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const client = createServerClient(supabaseUrl, anonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server Component / read-only cookie context.
        }
      },
    },
  });

  const {
    data: { user },
    error,
  } = await client.auth.getUser();

  if (error && error.name !== "AuthSessionMissingError") throw error;
  return user?.id || null;
}

async function paged<T>(
  fetchPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>
): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await fetchPage(from, from + PAGE_SIZE - 1);
    if (error) throw new Error(error.message);
    const rows = data || [];
    all.push(...rows);
    if (rows.length < PAGE_SIZE) return all;
    if (all.length > 20000) throw new Error("Learner history exceeds the safe read window");
  }
}

let corpusCache:
  | { expiresAt: number; rows: LearnerQuestionMeta[] }
  | undefined;

async function getCorpus(supabase: SupabaseClient): Promise<LearnerQuestionMeta[]> {
  if (corpusCache && corpusCache.expiresAt > Date.now()) return corpusCache.rows;

  const rows = await paged<LearnerQuestionMeta>((from, to) =>
    supabase
      .from("v_dp_question_intelligence_v2")
      .select(
        "id,question_id,exam,paper,question,final_opt,subject,topic,difficulty_category,taxonomy_subject,taxonomy_topic,taxonomy_concept,production_eligible,intelligence_eligible,student_release_status"
      )
      .eq("production_eligible", true)
      .range(from, to)
  );

  corpusCache = { rows, expiresAt: Date.now() + 5 * 60 * 1000 };
  return rows;
}

type Stamped = Record<string, string | null>;

/**
 * Every day the learner showed up, across the whole app: mock attempts, AFCAT mocks and app visits.
 * Each source is optional: a missing table (e.g. the visit log before its migration) just contributes nothing.
 */
async function activityTraces(supabase: SupabaseClient, userId: string): Promise<(string | null)[]> {
  const read = async (table: string, columns: string) => {
    try {
      const rows = await paged<Stamped>((from, to) =>
        supabase.from(table).select(columns).eq("user_id", userId).range(from, to) as unknown as PromiseLike<{
          data: Stamped[] | null;
          error: { message: string } | null;
        }>
      );
      return rows.flatMap((row) => Object.values(row));
    } catch {
      return [];
    }
  };
  const lists = await Promise.all([
    read("mock_sessions", "started_at,finished_at"),
    read("afcat_sessions", "started_at,finished_at"),
    read("learner_activity_days", "day"),
  ]);
  return lists.flat();
}

/** Opening the dashboard counts as showing up today. Best effort: never blocks the response. */
async function recordVisit(supabase: SupabaseClient, userId: string): Promise<void> {
  try {
    await supabase
      .from("learner_activity_days")
      .upsert({ user_id: userId, day: istDay(Date.now()) }, { onConflict: "user_id,day", ignoreDuplicates: true });
  } catch {
    // Visit log not migrated yet.
  }
}

/** Keep the learner inside the selected paper tab when they follow a dashboard link. */
function withPaperLinks<T>(value: T, tab: string): T {
  const walk = (node: unknown, key = ""): unknown => {
    if (typeof node === "string") {
      if (/href$/i.test(key) && /^\/dashboard\/(practice|question-bank|mistakes)/.test(node) && !/[?&]paper=/.test(node)) {
        return `${node}${node.includes("?") ? "&" : "?"}paper=${tab}`;
      }
      return node;
    }
    if (Array.isArray(node)) return node.map((item) => walk(item, key));
    if (node && typeof node === "object") {
      return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, k)]));
    }
    return node;
  };
  return walk(value) as T;
}

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    if (!serviceRoleKey) {
      return NextResponse.json(
        { error: "Learner intelligence unavailable" },
        { status: 503 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    await recordVisit(supabase, userId);
    const [attempts, sessions, corpus, preferenceResult, extraActivity, mockInsights] = await Promise.all([
      paged<LearnerAttempt>((from, to) =>
        supabase
          .from("user_attempts")
          .select(
            "id,question_id,selected_option,is_correct,time_taken,attempted_at,session_id,mode"
          )
          .eq("user_id", userId)
          .order("attempted_at", { ascending: false })
          .range(from, to)
      ),
      paged<LearnerSession>((from, to) =>
        supabase
          .from("practice_sessions")
          .select(
            "id,title,mode,filters,question_ids,current_index,is_completed,total_questions,correct_count,incorrect_count,time_spent_seconds,started_at,updated_at,completed_at"
          )
          .eq("user_id", userId)
          .order("updated_at", { ascending: false })
          .range(from, to)
      ),
      getCorpus(supabase),
      supabase
        .from("user_exam_preferences")
        .select("exam")
        .eq("user_id", userId),
      activityTraces(supabase, userId),
      loadPremiumMockInsights(supabase, userId),
    ]);

    if (preferenceResult.error) throw new Error(preferenceResult.error.message);

    const targetExams = (preferenceResult.data || []).map((row) => row.exam);
    // Each paper tab (GS / Maths / English / NDA Maths / NDA GAT) gets its own dashboard: only its questions,
    // attempts and sessions count, so Maths never dilutes GS analytics and vice versa.
    const papers = new Set(paperTabDbValues(request.nextUrl.searchParams.get("paper")));
    const scopedCorpus = corpus.filter((q) => papers.has(String(q.paper ?? "")));
    const scopedIds = new Set(scopedCorpus.map((q) => q.id));
    const intelligence = deriveLearnerIntelligence({
      attempts: attempts.filter((a) => scopedIds.has(a.question_id)),
      sessions: sessions.filter((s) => (s.question_ids || []).some((id) => scopedIds.has(id))),
      corpus: scopedCorpus,
      targetExams,
      // The streak is about showing up, so it spans every paper tab, mock and visit, not just this tab.
      activity: [
        ...attempts.map((a) => a.attempted_at),
        ...sessions.flatMap((s) => [s.started_at, s.updated_at, s.completed_at]),
        ...extraActivity,
        Date.now(),
      ],
    });

    const tab = parseSeparatePaperTab(request.nextUrl.searchParams.get("paper"));
    const combined = mockInsights ? attachPremiumMockInsights(intelligence, mockInsights) : intelligence;
    const body = tab ? withPaperLinks(combined, tab) : combined;
    return NextResponse.json(body, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Learner intelligence GET error:", error);
    return NextResponse.json(
      { error: "Learner intelligence unavailable" },
      { status: 500 }
    );
  }
}

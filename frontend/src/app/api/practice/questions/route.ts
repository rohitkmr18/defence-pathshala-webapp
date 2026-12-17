import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createClient as createUserClient } from "@/lib/supabase/server";
import { EXACT_PYQ_ID, questionBeforeAttempt } from "@/lib/exact-pyq";
import { DRILL_PAGE_SIZE, MAX_GUEST_DRILL_HISTORY, normalizeDrillHistory, selectDrillBatch } from "@/lib/drill-selection";
import { expandExamQuery } from "@/lib/exams";
import { normalizeQuestion } from "@/lib/question-intelligence";
import { parseFiltersFromSearchParams, parseListParam } from "@/lib/question-filters";

import { isContentEligible, isCompletePaper, CONTENT_UNAVAILABLE_MESSAGE, PAPER_UNAVAILABLE_MESSAGE } from "@/lib/content-quality";
import { liveDbPaperValues, paperTabDbValues } from "@/lib/exam-registry";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://afhwegrxnvgsqbqadvwr.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function GET(request: NextRequest) {
  return readQuestions(request);
}

export async function POST(request: NextRequest) {
  return readQuestions(request, true);
}

async function readQuestions(request: NextRequest, freshDrill = false) {
  const externalId = request.nextUrl.searchParams.get("question_id");
  const specificIds = parseListParam(request.nextUrl.searchParams.get("ids") || request.nextUrl.searchParams.get("id"));
  const fullPaper = request.nextUrl.searchParams.get("mode") === "full_paper";
  if (freshDrill && (externalId !== null || specificIds.length || fullPaper)) {
    return NextResponse.json({ error: "Drill selection requires a new filtered set." }, { status: 400 });
  }
  // Read canonical content directly so an older backend cannot bypass holds or omit versions.
  try {
    if (!serviceRoleKey) {
      return NextResponse.json({ error: "Service role key missing" }, { status: 500 });
    }

    let userId: string | null = null;
    if (externalId !== null || freshDrill) {
      if (externalId !== null && !EXACT_PYQ_ID.test(externalId)) return NextResponse.json({ error: "Invalid PYQ ID" }, { status: 400 });
      const userClient = await createUserClient();
      const { data: { user }, error } = await userClient.auth.getUser();
      if (externalId !== null && (error || !user)) return NextResponse.json({ error: "Sign in to attempt this PYQ" }, { status: 401 });
      if (freshDrill && error && error.name !== "AuthSessionMissingError") {
        return NextResponse.json({ error: "Could not confirm Drill history. Please try again." }, { status: 503 });
      }
      userId = user?.id ?? null;
    }
    const supabase = createClient(supabaseUrl, serviceRoleKey);
    const searchParams = request.nextUrl.searchParams;
    const filters = parseFiltersFromSearchParams(searchParams);
    const limit = freshDrill
      ? Math.min(150, Math.max(1, filters.limit || 100))
      : specificIds.length || filters.limit || 150;

    const buildCanonicalQuery = <Columns extends string>(columns: Columns) => {
      let query = supabase
        .from("v_dp_question_intelligence_v2")
        .select(columns)
        .eq("content_eligible", true).in("paper", externalId !== null || specificIds.length > 0 ? liveDbPaperValues() : paperTabDbValues(searchParams.get("paper")));

      if (externalId !== null) {
        query = query.eq("question_id", externalId);
      } else if (specificIds.length > 0) {
        query = query.in("id", specificIds);
      } else {
        if (filters.exams.length > 0) {
          const expandedExams = Array.from(
            new Set(filters.exams.flatMap((ex) => expandExamQuery(ex)))
          );
          if (expandedExams.length > 0) {
            query = query.in("exam", expandedExams);
          }
        }

        if (filters.years.length > 0) {
          query = query.in("year", filters.years);
        }

        if (filters.cycles.length > 0) {
          if (filters.cycles.includes("I")) {
            query = query.or(`cycle.in.(${filters.cycles.join(",")}),cycle.is.null`);
          } else {
            query = query.in("cycle", filters.cycles);
          }
        }

        if (filters.subjects.length > 0) {
          query = query.in("subject", filters.subjects);
        }

        if (filters.topics.length > 0) {
          query = query.in("topic", filters.topics);
        }

        if (filters.subtopics.length > 0) {
          query = query.in("subtopic", filters.subtopics);
        }

        if (filters.difficulties.length > 0) {
          query = query.in("difficulty_category", filters.difficulties);
        }

        if (filters.intelligenceOnly) {
          query = query.eq("intelligence_eligible", true);
        }
      }

      return query.order("q_num", { ascending: true });
    };

    if (freshDrill) {
      let seenIds: Set<string>;
      if (userId) {
        // The user can only affect their own selection. Never trust client-supplied
        // exposure history for a signed-in account.
        seenIds = new Set();
        for (let offset = 0; ; offset += DRILL_PAGE_SIZE) {
          const previous = await supabase.from("practice_sessions")
            .select("question_ids")
            .eq("user_id", userId)
            .in("mode", ["instant", "attempt"])
            .order("id", { ascending: true })
            .range(offset, offset + DRILL_PAGE_SIZE - 1);
          if (previous.error) return NextResponse.json({ error: "Drill history unavailable. Please try again." }, { status: 503 });
          for (const row of previous.data) {
            for (const id of normalizeDrillHistory(row.question_ids)) seenIds.add(id);
          }
          if (previous.data.length < DRILL_PAGE_SIZE) break;
        }
      } else {
        const history = await request.json().catch(() => null);
        if (!history || !Array.isArray(history.seenIds) || history.seenIds.length > MAX_GUEST_DRILL_HISTORY) {
          return NextResponse.json({ error: "Invalid Drill history" }, { status: 400 });
        }
        seenIds = new Set(normalizeDrillHistory(history.seenIds));
      }

      const chosen = await selectDrillBatch(async (offset, pageSize) => {
        const page = await buildCanonicalQuery("id,question_id,content_eligible,content_status,question,opt_a,opt_b,opt_c,opt_d,final_opt")
          .order("id", { ascending: true })
          .range(offset, offset + pageSize - 1);
        if (page.error) throw new Error("Could not load Drill questions. Please try again.");
        return page.data;
      }, seenIds, limit, isContentEligible);
      if (!chosen.length) return NextResponse.json({ questions: [], total: 0 }, {
        headers: { "Cache-Control": "private, no-store" },
      });
      const { data: fullRows, error: fullError } = await buildCanonicalQuery("*").in("id", chosen.map(row => row.id));
      if (fullError) return NextResponse.json({ error: "Could not load Drill questions. Please try again." }, { status: 503 });
      const rowsById = new Map(fullRows.filter(isContentEligible).map(row => [row.id, row]));
      if (chosen.some(row => !rowsById.has(row.id))) {
        return NextResponse.json({ error: CONTENT_UNAVAILABLE_MESSAGE, code: "CONTENT_WITHHELD" }, { status: 409 });
      }
      const questions = chosen.map(row => normalizeQuestion(rowsById.get(row.id)!));
      return NextResponse.json({ questions, total: questions.length }, {
        status: 200, headers: { "Cache-Control": "private, no-store" },
      });
    }

    const query = buildCanonicalQuery("*").limit(limit);

    const { data, error } = await query;

    if (error) {
      console.error("Canonical v2 read-model query error:", error);
      return NextResponse.json({ error: "Failed to query canonical intelligence read-model" }, { status: 500 });
    }

    const rawRows = data || [];
    const eligibleRows = rawRows.filter(isContentEligible);
    if (externalId !== null && (eligibleRows.length !== 1 || eligibleRows[0].question_id !== externalId)) {
      return NextResponse.json({ error: CONTENT_UNAVAILABLE_MESSAGE, code: "CONTENT_WITHHELD" }, { status: 409, headers: { "Cache-Control": "no-store" } });
    }
    if (specificIds.length > 0 && eligibleRows.length !== new Set(specificIds).size) {
      return NextResponse.json({ error: CONTENT_UNAVAILABLE_MESSAGE, code: "CONTENT_WITHHELD" }, { status: 409 });
    }
    if (fullPaper) {
      if (!isCompletePaper(eligibleRows)) {
        return NextResponse.json({ error: PAPER_UNAVAILABLE_MESSAGE, code: "PAPER_CONTENT_INCOMPLETE" }, { status: 409 });
      }
    }
    const normalizedQuestions = eligibleRows.map(normalizeQuestion);

    return NextResponse.json(
      { questions: externalId !== null ? normalizedQuestions.map(questionBeforeAttempt) : normalizedQuestions, total: normalizedQuestions.length },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err: unknown) {
    console.error("Failed to fetch questions:", err);
    return NextResponse.json({ error: err instanceof Error ? err.message : "Internal Server Error" }, { status: 500 });
  }
}

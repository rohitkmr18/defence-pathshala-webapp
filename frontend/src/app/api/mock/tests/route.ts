import { NextRequest, NextResponse } from "next/server";
import { mockAdmin } from "@/lib/mock/server";
import { DEFAULT_MOCK_PAPER, isMockPaperId } from "@/lib/mock/papers";

export const dynamic = "force-dynamic";
/** Published tests for one paper (?paper=cds-gk | cds-english; default cds-gk). */
export async function GET(request?: NextRequest) {
  const requested = request?.nextUrl?.searchParams.get("paper") ?? DEFAULT_MOCK_PAPER;
  if (!isMockPaperId(requested)) return NextResponse.json({ error: "Unknown paper" }, { status: 400 });
  try {
    const db = mockAdmin();
    const { data, error } = await db.from("mock_tests")
      .select("id,code,paper_id,title,duration_seconds,expected_questions,correct_points,wrong_points,points_divisor,max_marks,blueprint,release_version")
      .eq("status", "PUBLISHED").eq("paper_id", requested).order("code");
    if (error) throw error;
    return NextResponse.json({ tests: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Mock tests unavailable" }, { status: 503 });
  }
}

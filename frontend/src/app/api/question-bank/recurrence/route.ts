import { NextRequest, NextResponse } from "next/server";
import { PAPER_TABS, paperTabDbValues } from "@/lib/exam-registry";
import { getDecodeInsights } from "@/lib/decode-insights";

/**
 * How many distinct years each topic has been asked in, per exam, for the paper a question belongs to.
 * Shape: { [exam]: { span, topics: { "subject::topic": yearsAsked } } }. Public data, cached for an hour.
 */
export async function GET(request: NextRequest) {
  const dbPaper = request.nextUrl.searchParams.get("dbPaper") || "";
  const tab = PAPER_TABS.find((t) => t.id !== "gs" && paperTabDbValues(t.id).includes(dbPaper))?.id ?? null;
  const exams = await getDecodeInsights(tab);
  const body: Record<string, { span: number; topics: Record<string, number> }> = {};
  for (const e of exams) {
    body[e.exam] = { span: e.years.length, topics: Object.fromEntries(e.topics.map((t) => [`${t.subject}::${t.topic}`, t.yearsAsked])) };
  }
  return NextResponse.json(body, { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
}

import { NextRequest, NextResponse } from "next/server";
import { presentMockCatalogue } from "@/lib/mock/cds-mock-order";
import { publishedCdsSuccessors } from "@/lib/mock/cds-mock-display-server";
import { isMockUuid } from "@/lib/mock/engine";
import { mockPaperAvailable } from "@/lib/mock/project-guard";
import { mockAdmin } from "@/lib/mock/server";
import { DEFAULT_MOCK_PAPER, isMockPaperId } from "@/lib/mock/papers";
import { walletEnabled } from "@/lib/wallet/config";
import { walletRPC } from "@/lib/wallet/server";

export const dynamic = "force-dynamic";
/** Published tests for one paper (?paper=cds-gk | cds-english; default cds-gk). */
export async function GET(request: NextRequest) {
  const requested = request?.nextUrl?.searchParams.get("paper") ?? DEFAULT_MOCK_PAPER;
  if (!isMockPaperId(requested) || !mockPaperAvailable(requested)) return NextResponse.json({ error: "Unknown paper" }, { status: 400 });
  const testId=request?.nextUrl?.searchParams.get("testId")??null;
  if(testId!==null&&!isMockUuid(testId))return NextResponse.json({error:"Invalid test ID"},{status:400});
  try {
    const db = mockAdmin();
    let query = db.from("mock_tests")
      .select("id,code,paper_id,title,duration_seconds,expected_questions,correct_points,wrong_points,points_divisor,max_marks,blueprint,release_version")
      .eq("status", "PUBLISHED").eq("paper_id", requested).order("code");
    if(testId)query=query.eq("id",testId);
    const {data,error}=await query;
    if (error) throw error;
    // A wallet outage must not hide the catalogue or mislabel a premium mock as free.
    const prices = walletEnabled()
      ? await walletRPC<{ test_id: string; coin_price: number }[]>("dp_wallet_mock_prices", { p_engine: "mock" }).catch(() => null)
      : [];
    const rows = data ?? [];
    const tests = presentMockCatalogue(rows, testId ? await publishedCdsSuccessors(db, rows) : []);
    const pricesById = new Map(prices?.map(({ test_id, coin_price }) => [test_id, coin_price]));
    return NextResponse.json({
      tests,
      coinPrices: prices === null ? null : Object.fromEntries(tests.map(({ id }) => [id, pricesById.get(id) ?? 0])),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Mock tests unavailable" }, { status: 503 });
  }
}

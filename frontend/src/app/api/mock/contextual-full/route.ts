import { NextResponse } from "next/server";
import { fullPaperForSectional } from "@/lib/mock/contextual-practice";
import { fullMockOffer, type HubMock } from "@/lib/mock/full-hub-model";
import { loadFullHubPersonal } from "@/lib/mock/full-hub-server";
import { loadAfcatPublicMocks, loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import { walletEnabled } from "@/lib/wallet/config";
import { walletRPC, walletUser } from "@/lib/wallet/server";

export const dynamic = "force-dynamic";
const out = (offer: { testId: string; price: number } | null) => NextResponse.json({ offer }, { headers: { "Cache-Control": "private, no-store" } });

/** A read-only next offer. Never starts a timer, creates an order, or grants a mock. */
export async function GET(request: Request) {
  if (!walletEnabled()) return out(null);
  const params = new URL(request.url).searchParams;
  const exam = params.get("exam") ?? "";
  const subject = params.get("subject") ?? "";
  const context = fullPaperForSectional(exam, subject);
  if (!context) return out(null);
  try {
    if (!await walletUser()) return out(null);
    const paper = context.paper;
    const [rows, prices] = await Promise.all([
      paper === "afcat-full" ? loadAfcatPublicMocks() : loadPublicMockCatalogue(paper),
      walletRPC<{ test_id: string; coin_price: number }[]>("dp_wallet_mock_prices", { p_engine: paper === "afcat-full" ? "afcat" : "mock" }),
    ]);
    if (!rows?.length || !Array.isArray(prices)) return out(null);
    const byId = new Map(prices.map(({ test_id, coin_price }) => [test_id, coin_price]));
    const eligible: HubMock[] = rows.map(row => ({
      id: row.id, code: row.code, title: row.title, exam: context.exam, paper: paper === "afcat-full" ? undefined : paper,
      questions: row.expected_questions, durationSeconds: row.duration_seconds, maxMarks: Number(row.max_marks), coinPrice: byId.get(row.id),
    }));
    const personal = await loadFullHubPersonal(eligible, true);
    const next = fullMockOffer(eligible, context.exam, paper, personal.progress, personal.access, personal.purchasedAt).next;
    if (!next || next.resume || typeof next.coinPrice !== "number" || !Number.isSafeInteger(next.coinPrice) || next.coinPrice <= 0 || personal.access.get(next.id) !== "locked") return out(null);
    return out({ testId: next.id, price: next.coinPrice });
  } catch {
    return out(null);
  }
}

import { NextResponse } from "next/server";
import { loadAfcatPublicMocks, loadCapfPublicMocks, loadCdsPublicMocks, loadPublicMockCatalogue } from "@/lib/public-mock-inventory";
import { loadFullHubPersonal } from "@/lib/mock/full-hub-server";
import type { HubMock } from "@/lib/mock/full-hub-model";
import { sectionalAttemptsAllowed, sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { walletEnabled } from "@/lib/wallet/config";
import { walletRPC, walletUser } from "@/lib/wallet/server";
import { isUuid } from "@/lib/wallet/validate";

export const dynamic = "force-dynamic";

type Attempt = { title: string; format: "Full mock" | "Sectional test"; href: string; action: "See analysis" | "Resume"; date?: string; detail?: string };
type SectionalRow = { attemptId: string; exam: string; subject: string; topic: string; count: number; completed: boolean; createdAt?: string };
const out = (data: object, status = 200) => NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

async function fullHistory(): Promise<Attempt[]> {
  const [cds, capf, afcat, nda] = await Promise.all([
    loadCdsPublicMocks(), loadCapfPublicMocks(), loadAfcatPublicMocks(), loadPublicMockCatalogue("nda-maths"),
  ]);
  const catalogue: HubMock[] = [
    ...(cds ?? []).map((m) => ({ id: m.id, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "CDS" as const, paper: m.paper_id })),
    ...(capf ?? []).map((m) => ({ id: m.id, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "CAPF" as const, paper: m.paper_id })),
    ...(afcat ?? []).map((m) => ({ id: m.id, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "AFCAT" as const })),
    ...(nda ?? []).map((m) => ({ id: m.id, title: m.title, questions: m.expected_questions, durationSeconds: m.duration_seconds, maxMarks: Number(m.max_marks), exam: "NDA" as const, paper: "nda-maths" as const })),
  ];
  // Existing history rules: latest result and any unexpired attempt for the signed-in learner, per paper.
  const { progress } = await loadFullHubPersonal(catalogue, false);
  return catalogue.flatMap<Attempt>((m) => {
    const p = progress.get(m.id);
    if (!p) return [];
    const entries: Attempt[] = [];
    if (p.resume) entries.push({ title: m.title, format: "Full mock", href: p.resume, action: "Resume", detail: m.exam });
    if (p.review) entries.push({
      title: m.title, format: "Full mock", href: p.review, action: "See analysis", date: p.lastAt ?? undefined,
      detail: p.score !== null && p.max !== null ? m.exam + " · " + p.score + " / " + p.max : m.exam,
    });
    return entries;
  }).sort((a, b) => Number(b.action === "Resume") - Number(a.action === "Resume") || (b.date ?? "").localeCompare(a.date ?? ""));
}

async function sectionalHistory(userId: string): Promise<Attempt[]> {
  const runtime = sectionalRuntime();
  if (!runtime || !sectionalAttemptsAllowed(userId)) return [];
  const rows = await walletRPC<SectionalRow[]>("dp_sectional_history", { p_user: userId, p_release: runtime.release });
  return (rows ?? []).filter((r) => isUuid(r.attemptId)).map((r) => ({
    title: r.topic || r.subject, format: "Sectional test", href: "/mock-tests/sectional/" + encodeURIComponent(r.attemptId),
    action: r.completed ? "See analysis" : "Resume", date: r.createdAt, detail: r.exam + " · " + r.count + " questions",
  }));
}

export async function GET() {
  if (!walletEnabled()) return out({ error: "Wallet unavailable" }, 404);
  try {
    const user = await walletUser();
    if (!user) return out({ error: "Sign in required" }, 401);
    const [full, sectional] = await Promise.allSettled([fullHistory(), sectionalHistory(user.id)]);
    if (full.status === "rejected" && sectional.status === "rejected") return out({ error: "Could not load attempts" }, 503);
    return out({ full: full.status === "fulfilled" ? full.value : null, sectional: sectional.status === "fulfilled" ? sectional.value : null });
  } catch {
    return out({ error: "Could not load attempts" }, 503);
  }
}


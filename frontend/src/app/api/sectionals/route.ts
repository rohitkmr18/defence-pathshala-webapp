import { NextResponse } from "next/server";
import { sectionalAttemptsAllowed as attemptsAllowed, sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { walletRPC, walletUser } from "@/lib/wallet/server";
import { sectionalDiagram } from "@/lib/sectional-diagram";
import { isUuid } from "@/lib/wallet/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const out = (status: number, body: unknown) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
const notFound = () => out(404, { error: "Sectional tests are not available" });
function reviewerAllowed(userId: string) {
  const allow = (process.env.DP_SECTIONALS_REVIEW_USER_IDS ?? "").split(",").map(x=>x.trim()).filter(Boolean);
  return allow.length > 0 && allow.every(isUuid) && allow.includes(userId);
}

function diagramResponse(raw: unknown) {
  const svg = sectionalDiagram(raw);
  return svg ? new Response(svg, { headers: {
    "Content-Type": "image/svg+xml; charset=utf-8", "Cache-Control": "private, no-store",
    "Content-Security-Policy": "default-src 'none'; style-src 'none'; script-src 'none'; sandbox",
    "X-Content-Type-Options": "nosniff", "Cross-Origin-Resource-Policy": "same-origin"
  } }) : notFound();
}

const validLabel = (value: unknown): value is string =>
  typeof value === "string" && value.trim() === value && value.length > 0 && value.length <= 120;
const requestIdValid = (id: unknown): id is string => typeof id === "string" && isUuid(id);

async function readSmallJson(req: Request): Promise<Record<string, unknown> | null> {
  if (!req.headers.get("content-type")?.startsWith("application/json")) return null;
  const reader = req.body?.getReader();
  if (!reader) return null;
  const utf8 = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let raw = "";
  try {
    for (;;) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.length;
      if (size > 2048) { await reader.cancel(); return null; }
      raw += utf8.decode(part.value, { stream: true });
    }
    const body: unknown = JSON.parse(raw + utf8.decode());
    return body !== null && typeof body === "object" && !Array.isArray(body) ? body as Record<string, unknown> : null;
  } catch { return null; }
  finally { reader.releaseLock(); }
}

export async function GET(req: Request) {
  const runtime = sectionalRuntime();
  const release = runtime?.release;
  if (!release) return notFound();
  try {
    const user = await walletUser();
    const params = new URL(req.url).searchParams;
    if (!user) {
      const order = params.size===0 ? await walletRPC<unknown[]>("dp_sectional_selection_order", { p_release: release, p_user: null }).catch(()=>[]) : [];
      return out(401, { error: "Sign in required", order });
    }
    const attempt = params.get("attempt");
    const result = params.get("result");
    const diagram = params.get("diagram");
    const archive = params.get("archive");
    if (!runtime?.attemptUI) {
      const set = params.get("previewSet");
      const canReview = reviewerAllowed(user.id);
      if (attempt !== null || result !== null || archive !== null) return notFound();
      if (set !== null) {
        if (!canReview || !/^[A-Za-z0-9][A-Za-z0-9._-]{2,100}$/.test(set)) return notFound();
        if (diagram !== null) {
          if (!/^[1-9][0-9]?$/.test(diagram) || Number(diagram)>25) return notFound();
          return diagramResponse(await walletRPC<string | null>("dp_sectional_preview_diagram", { p_release: release, p_set: set, p_position: Number(diagram) }));
        }
        const data = await walletRPC<object | null>("dp_sectional_preview_set", { p_release: release, p_set: set });
        return data ? out(200, data) : notFound();
      }
      if (diagram !== null) return notFound();
      const catalogue = await walletRPC<object>("dp_sectional_preview_catalogue", { p_release: release });
      const order = await walletRPC<unknown[]>("dp_sectional_selection_order", { p_release: release, p_user: null }).catch(()=>[]);
      return out(200, { ...catalogue, order, canStart: false, layoutOnly: true, canReview, history: [] });
    }
    if (archive !== null) {
      if (!attemptsAllowed(user.id) || !attempt || !isUuid(attempt) || !isUuid(archive) || diagram !== null || result !== null) return notFound();
      const data = await walletRPC<object | null>("dp_sectional_archived_result", { p_user: user.id, p_attempt: attempt, p_run: archive });
      return data ? out(200, data) : notFound();
    }
    if (diagram !== null) {
      if (!attemptsAllowed(user.id) || !attempt || !isUuid(attempt) || result !== null || !/^[1-9][0-9]?$/.test(diagram) || Number(diagram)>50) return notFound();
      const raw = await walletRPC<string | null>("dp_sectional_diagram", { p_user: user.id, p_attempt: attempt, p_position: Number(diagram) });
      return diagramResponse(raw);
    }
    if (attempt !== null && result !== null) return out(400, { error: "Select one result or attempt" });
    if (result !== null) {
      if (!attemptsAllowed(user.id)) return notFound();
      if (!isUuid(result)) return out(400, { error: "Invalid run" });
      const data = await walletRPC<object | null>("dp_sectional_result", { p_user: user.id, p_run: result });
      return data ? out(200, data) : notFound();
    }
    if (attempt !== null) {
      if (!attemptsAllowed(user.id)) return notFound();
      if (!isUuid(attempt)) return out(400, { error: "Invalid attempt" });
      const data = await walletRPC<object | null>("dp_sectional_player", { p_user: user.id, p_attempt: attempt });
      return data ? out(200, data) : notFound();
    }
    const canStart = attemptsAllowed(user.id);
    const args = { p_user: user.id, p_release: release };
    const [data, history, order] = await Promise.all([
      walletRPC<object | null>("dp_sectional_availability", args),
      canStart ? walletRPC<unknown[]>("dp_sectional_history", args) : [],
      walletRPC<unknown[]>("dp_sectional_selection_order", args).catch(()=>[]),
    ]);
    if (!data) return notFound();
    return out(200, { ...data, order, canStart, history });
  } catch { return out(503, { error: "Could not load Sectional Tests" }); }
}

export async function POST(req: Request) {
  const runtime = sectionalRuntime();
  const release = runtime?.release;
  // Do not allow paid starts before the question player is ready and explicitly enabled.
  if (!release || !runtime?.attemptUI) return notFound();
  const site = req.headers.get("sec-fetch-site");
  if (req.headers.get("origin") !== new URL(req.url).origin || (site && site !== "same-origin")) {
    return out(403, { error: "Invalid origin" });
  }
  try {
    const user = await walletUser();
    if (!user) return out(401, { error: "Sign in required" });
    if (!attemptsAllowed(user.id)) return notFound();
    const body = await readSmallJson(req);
    if (!body) return out(400, { error: "Invalid request" });
    const { requestId, exam, subject, topic, kind, count, confirmSpend, price } = body;
    const freeQuote = price === 0 && runtime.startRpc === "dp_sectional_start";
    if (confirmSpend !== true || !requestIdValid(requestId) ||
        typeof exam !== "string" || !["NDA", "CDS", "CAPF", "AFCAT"].includes(exam) ||
        !validLabel(subject) || !validLabel(topic) || (kind !== "mixed" && kind !== "topic") ||
        (count !== 25 && count !== 50) || (!freeQuote && price !== (count === 25 ? 10 : 15))) {
      return out(400, { error: "Confirm the displayed price and a valid sectional selection" });
    }
    const rpc = runtime.startRpc;
    const result = await walletRPC<{ status: string; attemptId?: string; charged?: number }>(rpc, {
      p_user: user.id, p_request: requestId, p_release: release, p_exam: exam,
      p_subject: subject, p_topic: topic, p_kind: kind, p_count: count,
      ...(freeQuote ? { p_max_price: 0 } : {}),
    });
    if (result.status === "started") return out(201, result);
    if (result.status === "owned") return out(200, result);
    if (result.status === "insufficient" || result.status === "exhausted" || result.status === "request_mismatch" || result.status === "price_changed") return out(409, result);
    return notFound();
  } catch { return out(503, { error: "Could not complete sectional start. Retry the same request." }); }
}

export async function PATCH(req: Request) {
  if (!sectionalRuntime()?.attemptUI) return notFound();
  const site = req.headers.get("sec-fetch-site");
  if (req.headers.get("origin") !== new URL(req.url).origin || (site && site !== "same-origin")) {
    return out(403, { error: "Invalid origin" });
  }
  try {
    const user = await walletUser();
    if (!user) return out(401, { error: "Sign in required" });
    if (!attemptsAllowed(user.id)) return notFound();
    const body = await readSmallJson(req);
    if (!body || !requestIdValid(body.runId)) return out(400, { error: "Invalid run" });
    let status: string;
    if (body.action === "answer") {
      if (typeof body.position !== "number" || !Number.isInteger(body.position) || body.position < 1 || body.position > 50 ||
          (body.choice !== null && (typeof body.choice !== "string" || !["A","B","C","D"].includes(body.choice)))) {
        return out(400, { error: "Invalid answer" });
      }
      status = await walletRPC<string>("dp_sectional_answer", { p_user: user.id, p_run: body.runId, p_position: body.position, p_choice: body.choice });
    } else if (body.action === "submit") {
      status = await walletRPC<string>("dp_sectional_submit", { p_user: user.id, p_run: body.runId });
    } else if (body.action === "retake" && requestIdValid(body.attemptId)) {
      status = await walletRPC<string>("dp_sectional_retake", { p_user: user.id, p_attempt: body.attemptId, p_prior_run: body.runId });
    } else return out(400, { error: "Invalid action" });
    if (status === "not_found") return notFound();
    if (status === "request_mismatch" || status === "expired") return out(409, { status });
    if (status === "invalid") return out(400, { status });
    return out(200, { status });
  } catch { return out(503, { error: "Could not save your sectional test" }); }
}

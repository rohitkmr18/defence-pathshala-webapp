import { createHash } from "node:crypto";

type Draft = { sha256: string; package: string };
type Dependencies = {
  isFounder: () => Promise<boolean>;
  read: (day: string) => Promise<Draft | null>;
};

const headers = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "same-origin" };
const respond = (status: number, body: object) => Response.json(body, { status, headers });

export async function handleEditorialReview(request: Request, deps: Dependencies) {
  try {
    if (!await deps.isFounder()) return respond(401, { error: "Unauthorized" });
    const date = new URL(request.url).searchParams.get("date");
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
      return respond(400, { error: "Expected an edition date" });
    }
    const draft = await deps.read(date);
    if (!draft) return respond(404, { error: "Review is not ready" });
    const sha256 = createHash("sha256").update(draft.package, "utf8").digest("hex");
    if (sha256 !== draft.sha256) return respond(503, { error: "Review integrity check failed" });
    return respond(200, { draftId: `${date}-${sha256}`, sha256, snapshot: draft.package });
  } catch {
    return respond(503, { error: "Review unavailable" });
  }
}

type ApprovalDependencies = {
  isFounder: () => Promise<boolean>;
  enabled: () => boolean;
  publish: (date: string, digest: string) => Promise<{ id?: string; errorCode?: string }>;
};

export async function handleEditorialApproval(request: Request, deps: ApprovalDependencies) {
  if (request.headers.get("origin") !== new URL(request.url).origin ||
      !/^application\/json(?:;|$)/i.test(request.headers.get("content-type") ?? "")) {
    return respond(403, { error: "Approval requires a same-origin JSON request." });
  }
  try {
    if (!await deps.isFounder()) return respond(401, { error: "Unauthorized" });
    if (!deps.enabled()) return respond(403, { error: "Web publication is disabled in this environment." });
    const reader = request.body?.getReader();
    const decoder = new TextDecoder("utf-8", { fatal: true });
    if (!reader) return respond(400, { error: "Expected one draft reference." });
    let size = 0;
    let input = "";
    let body;
    try {
      while (true) {
        const chunk = await reader.read();
        if (chunk.done) break;
        size += chunk.value.byteLength;
        if (size > 1024) {
          await reader.cancel();
          return respond(413, { error: "Approval request is too large." });
        }
        input += decoder.decode(chunk.value, { stream: true });
      }
      body = JSON.parse(input + decoder.decode());
    } catch { return respond(400, { error: "Expected one draft reference." }); }
    if (!body || typeof body !== "object" || Object.keys(body).length !== 2 ||
        typeof body.draftId !== "string" || typeof body.sha256 !== "string" ||
        !/^\d{4}-\d{2}-\d{2}-[a-f0-9]{64}$/.test(body.draftId) ||
        body.draftId.slice(11) !== body.sha256) {
      return respond(400, { error: "The draft reference and SHA-256 must match." });
    }
    const date = body.draftId.slice(0, 10);
    const published = await deps.publish(date, body.sha256);
    if (published.errorCode === "draft_approval") return respond(409, { error: "Draft changed. Reload and review the latest edition." });
    if (published.errorCode === "23505") return respond(409, { error: "An edition already exists for this date." });
    if (published.errorCode === "P0001" || published.errorCode === "23514") {
      return respond(422, { error: "The edition failed atomic publication checks." });
    }
    if (!published.id || !/^[0-9a-f-]{36}$/i.test(published.id)) {
      return respond(502, { error: "Publication could not be confirmed. Check the dated edition before retrying." });
    }
    return respond(200, { date, postId: published.id });
  } catch {
    return respond(503, { error: "Publication could not be confirmed. Check the dated edition before retrying." });
  }
}

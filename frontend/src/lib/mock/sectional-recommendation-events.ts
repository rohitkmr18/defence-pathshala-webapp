import { trackLearningEvent } from "@/lib/learning-events";
import { encodePaidMockIntent, parsePaidMockIntent, sectionalCoinCost, type SectionalMockIntent } from "./paid-mock-intent";

const markerKey = "dp-drill-sectional-recommendation";
const maxAgeMs = 30 * 60 * 1000;
type Marker = { intent: string; resultId: string; clickedAt: number; previewed: boolean };

function canonical(intent: SectionalMockIntent): string | null {
  const parsed = parsePaidMockIntent(encodePaidMockIntent(intent));
  return parsed?.kind === "sectional" && parsed.count === 25 ? encodePaidMockIntent(parsed) : null;
}

function track(stage: "eligible" | "shown" | "clicked" | "preview" | "started", intent: SectionalMockIntent, resultId: string) {
  const key = canonical(intent);
  if (!key || !resultId) return;
  // IDs and the exact pool stay in this tab for deduplication/attribution only.
  // GA4 receives only coarse exam/paper, question count and a fixed source.
  try {
    trackLearningEvent("sectional_recommendation_" + stage, {
      exam: intent.exam, paper_index: intent.paper, question_count: intent.count, origin: "drill_result",
    }, resultId + ":" + key);
  } catch { /* Analytics must never block the learner. */ }
}

export function recordSectionalRecommendationEligible(intent: SectionalMockIntent, resultId: string) {
  track("eligible", intent, resultId);
}

export function recordSectionalRecommendationShown(intent: SectionalMockIntent, resultId: string) {
  track("shown", intent, resultId);
}

export function recordSectionalRecommendationClick(intent: SectionalMockIntent, resultId: string) {
  const key = canonical(intent);
  if (!key || !resultId) return;
  // A genuine click (including keyboard activation) establishes exposure.
  track("shown", intent, resultId);
  track("clicked", intent, resultId);
  try {
    sessionStorage.setItem(markerKey, JSON.stringify({ intent: key, resultId, clickedAt: Date.now(), previewed: false } satisfies Marker));
  } catch { /* Never block navigation if storage is unavailable. */ }
}

function currentMarker(intent: SectionalMockIntent): Marker | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(markerKey) || "null") as Marker | null;
    const now = Date.now();
    if (!value || !canonical(intent) || value.intent !== canonical(intent) ||
        typeof value.resultId !== "string" || !value.resultId ||
        !Number.isFinite(value.clickedAt) || value.clickedAt > now || now - value.clickedAt > maxAgeMs) return null;
    return value;
  } catch { return null; }
}

export function recordSectionalRecommendationPreview(intent: SectionalMockIntent) {
  const marker = currentMarker(intent);
  if (!marker) return;
  track("preview", intent, marker.resultId);
  try { sessionStorage.setItem(markerKey, JSON.stringify({ ...marker, previewed: true })); } catch { /* Best effort. */ }
}

export function clearSectionalRecommendation() {
  try { sessionStorage.removeItem(markerKey); } catch { /* Best effort. */ }
}

// Call only for a confirmed new paid start. Do not credit admin/free, failure, or replay.
export function recordSectionalRecommendationStarted(intent: SectionalMockIntent, charged: unknown) {
  const marker = currentMarker(intent);
  if (!marker || marker.previewed !== true || charged !== sectionalCoinCost(intent.count)) return;
  track("started", intent, marker.resultId);
  clearSectionalRecommendation();
}

import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { sectionalAttemptsAllowed, sectionalRuntime } from "./sectional-runtime";
import { projectPremiumMockInsights, type MockInsights, type RawMockInsights } from "./learner-insights";

/** Use the server-authenticated owner's ID only. Older environments omit the new projection until migrated. */
export async function loadPremiumMockInsights(db: SupabaseClient, ownerId: string, { includeMistakes = true } = {}): Promise<MockInsights|null> {
  const active = sectionalRuntime();
  const preview = active?.mode === "preview" && sectionalAttemptsAllowed(ownerId) ? active.release : null;
  try {
    const { data, error } = await db.rpc("dp_learner_mock_insights", {
      p_user: ownerId, p_preview_release: preview, p_include_mistakes: includeMistakes,
    });
    if (error) {
      if (error.code !== "PGRST202" && error.code !== "42883") console.error("Mock insights unavailable:", error.code);
      return null;
    }
    return data ? projectPremiumMockInsights(data as RawMockInsights) : null;
  } catch {
    console.error("Mock insights unavailable");
    return null;
  }
}

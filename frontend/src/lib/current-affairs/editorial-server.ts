import "server-only";
import { createHash } from "node:crypto";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { validateEditorialEdition } from "./editorial-validation";

const project = "https://afhwegrxnvgsqbqadvwr.supabase.co";
// Explicitly isolated acceptance database; never accept an arbitrary preview target.
const stagingRef = "pxfstrzceyxnweeaydvz";

// A date closes at 03:30 UTC, which is 09:00 IST.
export function latestClosedEditionDate(now = Date.now()) {
  return new Date(now - 210 * 60000).toISOString().slice(0, 10);
}

export async function editorialIdentity() {
  const founder = process.env.ADMIN_EMAIL;
  if (!founder) return "unavailable";
  const auth = await createClient();
  const { data: { user }, error } = await auth.auth.getUser();
  if (error || !user) return "anonymous";
  return user.email_confirmed_at && user.email?.toLowerCase() === founder.toLowerCase() ? "founder" : "learner";
}

export function editorialService() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key || (process.env.VERCEL_ENV === "preview" && new URL(url).origin === project)) {
    throw new Error("Review storage unavailable");
  }
  return createServiceClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

export function webPublicationEnabled() {
  return process.env.CURRENT_AFFAIRS_WEB_PUBLISH_ENABLED === "true"
    && ((process.env.VERCEL_ENV === "production"
      && process.env.NEXT_PUBLIC_SUPABASE_URL === project)
      || (process.env.VERCEL_ENV === "preview"
        && process.env.CURRENT_AFFAIRS_STAGING_PROJECT_REF === stagingRef
        && process.env.NEXT_PUBLIC_SUPABASE_URL === `https://${stagingRef}.supabase.co`))
    && !!process.env.SUPABASE_SERVICE_ROLE_KEY;
}

export async function publishEditorialDraft(service: ReturnType<typeof editorialService>, date: string, digest: string) {
  const { data, error } = await service.from("ca_editorial_drafts").select("package")
    .eq("edition_date", date).eq("sha256", digest).abortSignal(AbortSignal.timeout(10000)).maybeSingle();
  if (error) return { errorCode: error.code || "unknown" };
  if (!data || createHash("sha256").update(data.package, "utf8").digest("hex") !== digest) {
    return { errorCode: "draft_approval" };
  }
  try { validateEditorialEdition(JSON.parse(data.package).edition); }
  catch { return { errorCode: "draft_approval" }; }
  // The RPC locks the edition and rechecks the latest immutable revision and eligible PYQs.
  const result = await service.rpc("ca_publish_editorial", { day: date, digest })
    .abortSignal(AbortSignal.timeout(15000));
  if (result.error?.code === "P0001" && /draft approval/i.test(result.error.message)) return { errorCode: "draft_approval" };
  return result.error ? { errorCode: result.error.code || "unknown" } : { id: result.data };
}

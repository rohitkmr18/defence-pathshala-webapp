import { publishEditorialDraft } from "@/lib/current-affairs/editorial-server";
import { createClient } from "@supabase/supabase-js";
import { verifyPublishingIdentity } from "@/lib/current-affairs/github-identity";
import { handlePublishingRequest } from "@/lib/current-affairs/automation-handler";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const readKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const service = () => createClient(url!, serviceKey!, { auth: { persistSession: false, autoRefreshToken: false } });
  async function publishEditorial(day: string, digest: string | null, legacyPayload?: Record<string, unknown>) {
    const { data, error } = await service().rpc("ca_publish_editorial", {
      day, digest, legacy_payload: legacyPayload,
    });
    if (error?.code === "P0001" && /draft approval/i.test(error.message)) return { errorCode: "draft_approval" };
    return error ? { errorCode: error.code || "unknown" } : { id: data };
  }
  return handlePublishingRequest(req, {
    verify: verifyPublishingIdentity,
    ready: () => url === "https://afhwegrxnvgsqbqadvwr.supabase.co" && !!serviceKey,
    production: process.env.VERCEL_ENV === "production",
    publish: payload => publishEditorial(String(payload.date), null, payload),
    publishDraft: (date, digest) => publishEditorialDraft(service(), date, digest),
    connectivity: async () => {
      if (!readKey || readKey === serviceKey) return false;
      const reader = createClient(url!, readKey, { auth: { persistSession: false, autoRefreshToken: false } });
      const { error } = await reader.from("current_affairs_posts").select("id").eq("published", true).limit(1);
      return !error;
    },
    audit: record => console.info("current_affairs_publication", JSON.stringify(record)),
  });
}

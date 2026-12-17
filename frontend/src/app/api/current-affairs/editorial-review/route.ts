import { editorialIdentity, editorialService, publishEditorialDraft, webPublicationEnabled } from "@/lib/current-affairs/editorial-server";
import { handleEditorialApproval, handleEditorialReview } from "@/lib/current-affairs/editorial-review";

export const runtime = "nodejs";
const isFounder = async () => await editorialIdentity() === "founder";

export async function GET(request: Request) {
  return handleEditorialReview(request, {
    isFounder,
    async read(date) {
      const { data, error } = await editorialService().from("ca_editorial_drafts").select("sha256,package")
        .eq("edition_date", date).order("revision", { ascending: false }).limit(1)
        .abortSignal(AbortSignal.timeout(10000)).maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

export async function POST(request: Request) {
  return handleEditorialApproval(request, {
    isFounder,
    enabled: webPublicationEnabled,
    publish: (date, digest) => publishEditorialDraft(editorialService(), date, digest),
  });
}

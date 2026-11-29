import { notFound, redirect } from "next/navigation";
import { editorialIdentity, webPublicationEnabled } from "@/lib/current-affairs/editorial-server";
import FounderEditorialReview from "@/components/current-affairs/FounderEditorialReview";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private editorial review", robots: { index: false, follow: false } };

export default async function ReviewPage() {
  const identity = await editorialIdentity();
  if (identity === "anonymous") redirect("/auth/login?next=/admin/current-affairs/review");
  if (identity !== "founder") notFound();
  // 03:30 UTC is the closed reporting cutoff for the current IST edition.
  const date = new Date(Date.now() - 210 * 60000).toISOString().slice(0, 10);
  return <FounderEditorialReview initialDate={date} publicationEnabled={webPublicationEnabled()} />;
}

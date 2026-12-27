import { notFound, redirect } from "next/navigation";
import { editorialIdentity, latestClosedEditionDate, webPublicationEnabled } from "@/lib/current-affairs/editorial-server";
import FounderEditorialReview from "@/components/current-affairs/FounderEditorialReview";

export const dynamic = "force-dynamic";
export const metadata = { title: "Private editorial review", robots: { index: false, follow: false } };

export default async function ReviewPage() {
  const identity = await editorialIdentity();
  if (identity === "anonymous") redirect("/auth/login?next=/admin/current-affairs/review");
  if (identity !== "founder") notFound();
  return <FounderEditorialReview initialDate={latestClosedEditionDate()} publicationEnabled={webPublicationEnabled()} />;
}

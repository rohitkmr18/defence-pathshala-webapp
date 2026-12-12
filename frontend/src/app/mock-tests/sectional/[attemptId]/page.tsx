import { notFound } from "next/navigation";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { isUuid } from "@/lib/wallet/validate";
import SectionalPlayer from "@/components/mock/SectionalPlayer";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: {
  params: Promise<{ attemptId: string }>; searchParams: Promise<{ review?: string | string[] }>;
}) {
  const { attemptId } = await params;
  const { review } = await searchParams;
  if (!sectionalRuntime()?.attemptUI || !isUuid(attemptId) ||
    (review !== undefined && (typeof review !== "string" || !isUuid(review)))) notFound();
  return <SectionalPlayer attemptId={attemptId} reviewId={review} />;
}

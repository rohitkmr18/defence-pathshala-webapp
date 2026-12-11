import { notFound } from "next/navigation";
import { isUuid } from "@/lib/wallet/validate";
import SectionalPlayer from "@/components/mock/SectionalPlayer";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  if (process.env.VERCEL_ENV !== "preview" || process.env.DP_SECTIONALS_PREVIEW !== "1" ||
    process.env.DP_SECTIONALS_ATTEMPT_UI !== "1" || !isUuid(attemptId)) notFound();
  return <SectionalPlayer attemptId={attemptId} />;
}

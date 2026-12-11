import { notFound } from "next/navigation";
import { sectionalRuntime } from "@/lib/mock/sectional-runtime";
import { isUuid } from "@/lib/wallet/validate";
import SectionalPlayer from "@/components/mock/SectionalPlayer";
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = await params;
  if (!sectionalRuntime()?.attemptUI || !isUuid(attemptId)) notFound();
  return <SectionalPlayer attemptId={attemptId} />;
}

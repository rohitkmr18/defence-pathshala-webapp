import { notFound } from "next/navigation";
import MockPlayer from "@/components/mock/MockPlayer";
import { cdsMathsAvailable } from "@/lib/mock/project-guard";

export const metadata = { title: "CDS Mathematics mock attempt", robots: { index: false, follow: false } };

export default async function CdsMathsSession({ params }: { params: Promise<{ sessionId: string }> }) {
  if (!cdsMathsAvailable()) notFound();
  return <MockPlayer sessionId={(await params).sessionId} initialPaper="cds-maths" />;
}

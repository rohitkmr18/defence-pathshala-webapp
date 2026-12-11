import { notFound } from "next/navigation";
import MockPlayer from "@/components/mock/MockPlayer";
import { ndaMathsAvailable } from "@/lib/mock/project-guard";

export const metadata = { title: "NDA Mathematics mock attempt", robots: { index: false, follow: false } };
export default async function NdaMathsSession({ params }: { params: Promise<{sessionId:string}> }) {
  if (!ndaMathsAvailable()) notFound();
  return <MockPlayer sessionId={(await params).sessionId} />;
}

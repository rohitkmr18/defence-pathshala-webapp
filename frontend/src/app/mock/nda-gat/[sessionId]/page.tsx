import { notFound } from "next/navigation";
import MockPlayer from "@/components/mock/MockPlayer";
import { ndaGatAvailable } from "@/lib/mock/project-guard";

export const metadata = { title: "NDA GAT mock attempt", robots: { index: false, follow: false } };
export default async function NdaGatSession({ params }: { params: Promise<{sessionId:string}> }) {
  if (!ndaGatAvailable()) notFound();
  return <MockPlayer initialPaper="nda-gat" sessionId={(await params).sessionId} />;
}

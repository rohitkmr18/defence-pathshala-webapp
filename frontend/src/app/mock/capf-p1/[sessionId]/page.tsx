import type { Metadata } from "next";
import MockPlayer from "@/components/mock/MockPlayer";

// A learner's attempt: private, never indexed. Own title: the site default mentions PYQs.
export const metadata: Metadata = { title: "CAPF Paper I mock attempt", robots: { index: false, follow: false } };

export default async function CapfPaperOneMockSession({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <MockPlayer sessionId={sessionId} />;
}

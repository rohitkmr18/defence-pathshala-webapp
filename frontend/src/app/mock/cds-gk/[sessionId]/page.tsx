import type { Metadata } from "next";
import MockPlayer from "@/components/mock/MockPlayer";

// A learner's attempt: private, never indexed.
// Own title: the site default mentions PYQs, and the route announcer reads the title on arrival.
export const metadata: Metadata = { title: "CDS GK mock attempt", robots: { index: false, follow: false } };

export default async function CdsGkMockSession({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <MockPlayer sessionId={sessionId} />;
}

import type { Metadata } from "next";
import MockPlayer from "@/components/mock/MockPlayer";

// A learner's attempt: private, never indexed.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function CdsEnglishMockSession({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <MockPlayer sessionId={sessionId} />;
}

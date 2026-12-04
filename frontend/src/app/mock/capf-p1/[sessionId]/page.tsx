import MockPlayer from "@/components/mock/MockPlayer";

export default async function CapfPaperOneMockSession({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <MockPlayer sessionId={sessionId} />;
}

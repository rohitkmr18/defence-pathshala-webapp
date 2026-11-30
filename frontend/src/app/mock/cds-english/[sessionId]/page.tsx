import MockPlayer from "@/components/mock/MockPlayer";

export default async function CdsEnglishMockSession({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  return <MockPlayer sessionId={sessionId} />;
}

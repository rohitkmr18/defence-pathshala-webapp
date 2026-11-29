import { mockAdmin } from "@/lib/mock/server";
import { MOCK_PAPER_IDS, type MockPaperId } from "@/lib/mock/papers";
import { afcatStagingAdmin } from "@/lib/afcat/staging-server";
import { afcatMockLabel } from "@/lib/afcat/mock-labels";

export type PublicMock = {
  id: string;
  code: string;
  title: string;
  expected_questions: number;
  duration_seconds: number;
  max_marks: number;
};
export type PublicAfcatMock = PublicMock & { kind: string };
export type PublicCdsMock = PublicMock & { paper_id: MockPaperId };

/** Published DP mocks for every CDS paper the engine serves (GK and English). */
export async function loadCdsPublicMocks(): Promise<PublicCdsMock[] | null> {
  try {
    const { data, error } = await mockAdmin().from("mock_tests")
      .select("id,code,title,expected_questions,duration_seconds,max_marks,paper_id")
      .eq("status", "PUBLISHED").in("paper_id", [...MOCK_PAPER_IDS]).order("code");
    if (error) throw error;
    return data ?? [];
  } catch {
    return null;
  }
}

export async function loadAfcatPublicMocks(): Promise<PublicAfcatMock[] | null> {
  try {
    const { data, error } = await afcatStagingAdmin().from("afcat_tests")
      .select("id,code,title,kind,expected_questions,duration_seconds,max_marks")
      .eq("status", "PUBLISHED").eq("kind", "FULL_MOCK").like("code", "AFCAT-FM%").order("code");
    if (error) throw error;
    return (data ?? []).map(t => ({ ...t, title: afcatMockLabel(t.code, t.title) }));
  } catch {
    return null;
  }
}

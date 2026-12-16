import { mockPaperAvailable } from "@/lib/mock/project-guard";
import { presentMockCatalogue } from "@/lib/mock/cds-mock-order";
import { publishedCdsSuccessors } from "@/lib/mock/cds-mock-display-server";
import { isMockUuid } from "@/lib/mock/engine";
import { mockAdmin } from "@/lib/mock/server";
import { type MockPaperId } from "@/lib/mock/papers";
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

/** Published DP mocks for the CDS papers only; other exams, such as CAPF, have their own pages. */
const CDS_PAPER_IDS: MockPaperId[] = ["cds-gk", "cds-english", "cds-maths"];

export async function loadCdsPublicMocks(): Promise<PublicCdsMock[] | null> {
  try {
    const { data, error } = await mockAdmin().from("mock_tests")
      .select("id,code,title,expected_questions,duration_seconds,max_marks,paper_id")
      .eq("status", "PUBLISHED").in("paper_id", CDS_PAPER_IDS.filter(paper => mockPaperAvailable(paper))).order("code");
    if (error) throw error;
    return presentMockCatalogue(data ?? []);
  } catch {
    return null;
  }
}

/** Published DP mocks for CAPF (AC) Paper I. */
export async function loadCapfPublicMocks(): Promise<PublicCdsMock[] | null> {
  try {
    const { data, error } = await mockAdmin().from("mock_tests")
      .select("id,code,title,expected_questions,duration_seconds,max_marks,paper_id")
      .eq("status", "PUBLISHED").eq("paper_id", "capf-p1").order("code");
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

// Public catalogue metadata only; never select mock items, answers, or unpublished rows.
export type PublicMockCatalogueTest = PublicMock & {
  correct_points: number;
  wrong_points: number;
  points_divisor: number;
  blueprint: Record<string, number>;
};

export async function loadPublicMockCatalogue(paper: MockPaperId, testId?: string): Promise<PublicMockCatalogueTest[] | null> {
  if (!mockPaperAvailable(paper) || (testId !== undefined && !isMockUuid(testId))) return [];
  try {
    const db = mockAdmin();
    let query = db.from("mock_tests")
      .select("id,code,title,expected_questions,duration_seconds,max_marks,correct_points,wrong_points,points_divisor,blueprint")
      .eq("status", "PUBLISHED").eq("paper_id", paper).order("code");
    if (testId) query=query.eq("id",testId);
    const {data,error}=await query;
    if (error) throw error;
    const rows = data ?? [];
    return presentMockCatalogue(rows, testId ? await publishedCdsSuccessors(db, rows) : []);
  } catch {
    return null;
  }
}

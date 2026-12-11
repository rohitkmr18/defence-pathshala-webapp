import { MOCK_STAGING_PROJECT } from "@/lib/mock/project-guard";
import { mockAdmin } from "@/lib/mock/server";
import { sanitizeMockQuestion, type MockLearnerQuestion } from "@/lib/mock/serialize";

const CODES = ["NDA-MATH-M01-V1", "NDA-MATH-M02-V1"];

export function ndaQaEnabled(env = process.env) {
  return env.VERCEL_ENV === "preview" && env.NEXT_PUBLIC_SUPABASE_URL === `https://${MOCK_STAGING_PROJECT}.supabase.co`;
}

export async function loadNdaQaDrafts() {
  if (!ndaQaEnabled()) return [];
  const { data, error } = await mockAdmin().from("mock_tests")
    .select("id,code,title,expected_questions,duration_seconds,max_marks")
    .eq("paper_id", "nda-maths").eq("status", "DRAFT").in("code", CODES).order("code");
  if (error) throw error;
  return data ?? [];
}

type Bilingual = { en: string; hi: string };
export type NdaQaQuestion = MockLearnerQuestion & {
  bilingual: Bilingual;
  sharedContext?: Bilingual & { id: string };
};

function bilingual(value: unknown): Bilingual {
  if (!value || typeof value !== "object" || Array.isArray(value) || !("en" in value) || !("hi" in value)
    || typeof value.en !== "string" || typeof value.hi !== "string" || !value.en.trim() || !value.hi.trim()) {
    throw new Error("NDA text requires English and Hindi");
  }
  return { en: value.en, hi: value.hi };
}

export async function loadNdaQaPaper(code: string) {
  if (!CODES.includes(code)) return null;
  const test = (await loadNdaQaDrafts()).find((draft) => draft.code === code);
  if (!test) return null;
  const db = mockAdmin();
  const { data: items, error: itemError } = await db.from("mock_test_items")
    .select("question_id,position,question_content_version").eq("test_id", test.id).order("position");
  if (itemError || !items || items.length !== test.expected_questions) throw Error("NDA draft assignment is incomplete");
  const { data: rows, error: rowError } = await db.from("mock_questions")
    .select("id,subject,paper_id,stem,options,editorial_status,content_version").in("id", items.map((item) => item.question_id));
  if (rowError) throw rowError;
  const byId = new Map((rows ?? []).map((row) => [row.id, row]));
  const contexts = new Map<string, Bilingual>();
  const questions: NdaQaQuestion[] = items.map((item, index) => {
    const row = byId.get(item.question_id);
    if (item.position !== index + 1 || !row || row.paper_id !== "nda-maths" || row.editorial_status !== "APPROVED" || row.content_version !== item.question_content_version) {
      throw Error("NDA draft contains an unapproved or mismatched question");
    }
    const stem = row.stem as Record<string, unknown>;
    const question = sanitizeMockQuestion(row.id, item.position, row.subject, stem, row.options);
    const text = bilingual(stem.bilingual);
    if (stem.shared_context == null && stem.shared_context_id == null) return { ...question, bilingual: text };
    const id = stem.shared_context_id;
    if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id)) throw Error("NDA question has an invalid shared context ID");
    const context = bilingual(stem.shared_context);
    const previous = contexts.get(id);
    if (previous && (previous.en !== context.en || previous.hi !== context.hi)) throw Error("NDA shared context differs across questions");
    contexts.set(id, context);
    return { ...question, bilingual: text, sharedContext: { id, ...context } };
  });
  return { test, questions };
}

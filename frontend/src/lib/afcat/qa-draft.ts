import { afcatStagingAdmin } from "@/lib/afcat/staging-server";
import { isStagingMockPreview } from "@/lib/mock/project-guard";
import { sanitizeAfcatQuestion } from "@/lib/afcat/serialize";

const DRAFT_CODE = "AFCAT-FM05-V1";
const DRAFT_ID = "e50166b9-3b20-4043-8f80-eb4522b430ad";

export async function loadAfcatQaDraft() {
  if (!isStagingMockPreview()) return null;
  const { data, error } = await afcatStagingAdmin().from("afcat_tests")
    .select("id,code,title,expected_questions,duration_seconds,max_marks")
    .eq("id", DRAFT_ID).eq("code", DRAFT_CODE).eq("kind", "FULL_MOCK").eq("status", "DRAFT").maybeSingle();
  if (error) throw error;
  return data;
}

export async function loadAfcatQaPaper() {
  const test = await loadAfcatQaDraft();
  if (!test) return null;
  const db = afcatStagingAdmin();
  const { data: items, error: itemError } = await db.from("afcat_test_items")
    .select("question_id,position,question_content_version").eq("test_id", test.id).order("position");
  if (itemError || !items || items.length !== 100 || items.length !== test.expected_questions) throw Error("AFCAT draft assignment is incomplete");
  const ids = items.map((item) => item.question_id);
  const [questionsResult, assetsResult] = await Promise.all([
    db.from("afcat_questions").select("id,stem,options,editorial_status,content_version").in("id", ids),
    db.from("afcat_question_assets").select("id", { count: "exact", head: true }).in("question_id", ids),
  ]);
  if (questionsResult.error || assetsResult.error || assetsResult.count !== 0) throw Error("AFCAT draft content differs from the verified source");
  const byId = new Map((questionsResult.data ?? []).map((question) => [question.id, question]));
  const questions = items.map((item, index) => {
    const q = byId.get(item.question_id);
    if (item.position !== index + 1 || !q || q.editorial_status !== "APPROVED" || q.content_version !== item.question_content_version) {
      throw Error("AFCAT draft contains an unapproved or mismatched question");
    }
    return sanitizeAfcatQuestion(q.id, item.position, q.stem, q.options);
  });
  return { test, questions };
}

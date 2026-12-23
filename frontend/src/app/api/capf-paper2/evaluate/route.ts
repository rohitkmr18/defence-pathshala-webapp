import { capfP2Allowed, capfP2Rollout } from "@/lib/capf-p2-rollout";
import { NextRequest, NextResponse } from "next/server";
import {
  CAPF_P2_RUBRIC_VERSION,
  countWords,
  customTarget,
  ENGLISH_ONLY_MESSAGE,
  findTarget,
  istDayStart,
  needsEnglishRewrite,
  normaliseEvaluation,
  photoNeedsEnglishRewrite,
  validateImages,
  validateTypedAnswer,
  type ImageInput,
} from "@/lib/capf-p2-evaluator";
import { capfP2Admin, capfP2DailyLimit, capfP2Model, capfP2User, evaluateWithModel, modelAnswerWithModel, EvaluatorBusy, EvaluatorUnavailable } from "@/lib/capf-p2-server";

export const dynamic = "force-dynamic";
export const maxDuration = 180;
const NO_STORE = { "Cache-Control": "no-store" };

function fail(status: number, error: string, code?: string) {
  return NextResponse.json({ error, code }, { status, headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  const modeOfRollout = capfP2Rollout();
  if (modeOfRollout === "off") return fail(404, "Evaluator unavailable.");
  const user = await capfP2User().catch(() => null);
  if (!user) return fail(401, "Sign in to get your answer evaluated.", "SIGN_IN");
  if (!capfP2Allowed(modeOfRollout, user)) return fail(404, "Evaluator unavailable.");

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    body = parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return fail(400, "Invalid request.");
  }

  // Gemini's terms bar under-18 users, so every request carries the learner's 18+ confirmation.
  if (body.adult !== true) return fail(400, "Please confirm you are 18 or older to use the evaluator.", "AGE_CONFIRM");

  // The free provider does not permit personal or confidential information.
  // Confirm every submission, rather than treating a saved age checkbox as consent.
  if (body.anonymousSubmission !== true) return fail(400, "Please confirm that every answer and photo contains no personal or confidential information.", "ANONYMITY_CONFIRM");

  // A past-paper question, or the student's own question and topic (stored with part "z").
  const own = body.custom && typeof body.custom === "object" ? (body.custom as Record<string, unknown>) : null;
  const built = own ? customTarget(own.kind, own.topic, own.question) : null;
  if (built && "error" in built) return fail(400, built.error, "CUSTOM_QUESTION");
  const target = built ? built.target : findTarget(body.year, body.question, body.part);
  if (!target) return fail(400, "Unknown question.");
  const mode = body.mode === "photo" ? "photo" : body.mode === "typed" ? "typed" : null;
  if (!mode) return fail(400, "Choose typed or photo answer.");

  const answerText = mode === "typed" ? String(body.answer ?? "") : undefined;
  const images = mode === "photo" ? (body.images as ImageInput[]) : undefined;
  const invalid = mode === "typed" ? validateTypedAnswer(answerText) : validateImages(images);
  if (invalid) return fail(400, invalid);
  // Catch common identifying fields before any provider call. This is a
  // conservative additional check, not a guarantee that text is anonymous.
  const looksIdentifying = (text: string) => /[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(text) ||
    /(?:^|\n)\s*(?:name|roll\s*(?:no\.?|number)|registration\s*(?:no\.?|number)|phone(?:\s*number)?|mobile(?:\s*number)?|aadhaar)\s*[:：]/i.test(text);
  if ((mode === "typed" && looksIdentifying(answerText!)) || (target.custom && looksIdentifying(`${target.item.en}\n${target.custom.topic}`))) {
    return fail(422, "Remove identifying details from your answer and question before submitting.", "ANONYMITY_REQUIRED");
  }
  const typedWordCount = mode === "typed" ? countWords(answerText!) : null;
  // Q2 is English only (founder's decision): refuse a Hindi answer before any cost or daily-limit use.
  if (mode === "typed" && needsEnglishRewrite(target.question, answerText!)) return fail(422, ENGLISH_ONLY_MESSAGE, "ENGLISH_ONLY");

  let db: ReturnType<typeof capfP2Admin>;
  try {
    db = capfP2Admin();
  } catch {
    return fail(503, "The evaluator is not available right now.", "UNAVAILABLE");
  }

  const limit = capfP2DailyLimit();
  const { data: evaluationId, error: reserveError } = await db.rpc("capf_p2_reserve_evaluation", {
    p_user: user.id, p_year: target.year, p_question: target.question, p_part: target.part,
    p_mode: mode, p_rubric: CAPF_P2_RUBRIC_VERSION, p_limit: limit, p_day_start: istDayStart(),
  });
  if (reserveError) {
    if (reserveError.message?.includes("CAPF_P2_DAILY_LIMIT")) {
      return fail(429, `You have used today's ${limit} free evaluations. Come back tomorrow.`, "DAILY_LIMIT");
    }
    return fail(503, "The evaluator is not available right now.", "UNAVAILABLE");
  }

  try {
    const opts = { mode: mode as "typed" | "photo", answerText, wordCount: typedWordCount, images };
    // The model answer depends only on the question and language, so it is written alongside the marking.
    const modelAnswerJob = modelAnswerWithModel(target, opts);
    const marked = await evaluateWithModel(target, opts);
    if (mode === "photo" && photoNeedsEnglishRewrite(target.question, marked.input)) {
      await db.from("capf_p2_evaluations").update({ status: "FAILED" }).eq("id", evaluationId).eq("user_id", user.id);
      return fail(422, ENGLISH_ONLY_MESSAGE, "ENGLISH_ONLY");
    }
    const evaluation = normaliseEvaluation(marked.input, target.question, { typedWordCount });
    if (target.custom) evaluation.custom = { kind: target.q.kind, topic: target.custom.topic, question: target.item.en };
    const modelAnswer = await modelAnswerJob;
    if (modelAnswer) {
      evaluation.modelOutline = modelAnswer.structure;
      evaluation.modelAnswer = modelAnswer.answer;
    }
    const { error: saveError } = await db.from("capf_p2_evaluations").update({
      status: "COMPLETED",
      answer_text: mode === "typed" ? answerText : evaluation.transcription,
      word_count: evaluation.wordCount,
      result: evaluation,
      total_score: evaluation.total,
      model: capfP2Model(),
      input_tokens: marked.inputTokens,
      output_tokens: marked.outputTokens,
      completed_at: new Date().toISOString(),
    }).eq("id", evaluationId).eq("user_id", user.id);
    if (saveError) throw saveError;
    return NextResponse.json({ id: evaluationId, evaluation }, { headers: NO_STORE });
  } catch (error) {
    // Log the cause (never the answer text) so failures can be diagnosed from the runtime logs.
    console.error("capf-p2 evaluation failed", { mode, question: target.question, model: capfP2Model(), reason: error instanceof Error ? error.message : String(error) });
    // Failed attempts do not count towards the daily limit.
    await db.from("capf_p2_evaluations").update({ status: "FAILED" }).eq("id", evaluationId).eq("user_id", user.id);
    if (error instanceof EvaluatorUnavailable) return fail(503, "The evaluator is not available right now.", "UNAVAILABLE");
    if (error instanceof EvaluatorBusy) return fail(503, "The evaluator is busy right now. Please try again in a few minutes; this attempt was not counted.", "BUSY");
    return fail(502, "We could not evaluate this answer. Please try again; this attempt was not counted.", "EVALUATION_FAILED");
  }
}


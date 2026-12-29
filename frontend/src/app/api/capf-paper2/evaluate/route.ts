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

  if (typeof body.requestId !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.requestId)) {
    return fail(400, "Reload the evaluator before submitting.", "REQUEST_REQUIRED");
  }
  const limit = capfP2DailyLimit();
  const { data: reservation, error: reserveError } = await db.rpc("capf_p2_reserve_paid_evaluation", {
    p_user: user.id, p_request: body.requestId, p_year: target.year, p_question: target.question, p_part: target.part,
    p_mode: mode, p_rubric: CAPF_P2_RUBRIC_VERSION, p_limit: limit, p_day_start: istDayStart(),
  });
  if (reserveError) {
    if (reserveError.message?.includes("CAPF_P2_DAILY_LIMIT")) {
      return fail(429, `You have used today's ${limit} evaluations. Come back tomorrow.`, "DAILY_LIMIT");
    }
    return fail(503, "The evaluator is not available right now.", "UNAVAILABLE");
  }

  if (reservation?.status === "completed") return NextResponse.json({ id: reservation.id, evaluation: reservation.evaluation }, { headers: NO_STORE });
  if (reservation?.status === "insufficient") return fail(402, "You need 10 coins to evaluate an answer. Recharge your wallet.", "INSUFFICIENT_COINS");
  if (reservation?.status === "pending") return fail(409, "This evaluation is still processing. Check your history before trying again.", "PENDING");
  if (reservation?.status === "failed") return fail(409, "Your previous attempt did not complete. No coins were charged. You can submit again.", "RETRY");
  if (reservation?.status !== "reserved" || typeof reservation.id !== "string") return fail(503, "The evaluator is not available right now.", "UNAVAILABLE");
  const evaluationId = reservation.id;
  try {
    const startedAt = Date.now();
    const opts = { mode: mode as "typed" | "photo", answerText, wordCount: typedWordCount, images };
    // Marked twice, independently (a third time if the two disagree); see evaluateWithModel.
    const marked = await evaluateWithModel(target, opts);
    if (mode === "photo" && photoNeedsEnglishRewrite(target.question, marked.input)) {
      await db.from("capf_p2_evaluations").update({ status: "FAILED" }).eq("id", evaluationId).eq("user_id", user.id).eq("status", "PENDING");
      return fail(422, ENGLISH_ONLY_MESSAGE, "ENGLISH_ONLY");
    }
    const evaluation = normaliseEvaluation(marked.input, target.question, { typedWordCount });
    if (target.custom) evaluation.custom = { kind: target.q.kind, topic: target.custom.topic, question: target.item.en };
    if (marked.markings) evaluation.markings = marked.markings;
    if (marked.calibration) evaluation.calibration = marked.calibration;
    // The model answer is written after the marking, never at the same time, and only if time is
    // left; the marks are shown either way. It is in the language the student wrote in (Q2 is English).
    const language = target.question === 1 && evaluation.answerLanguage === "hi" ? "hi" : "en";
    const left = 170_000 - (Date.now() - startedAt);
    const modelAnswer = left > 25_000 ? await modelAnswerWithModel(target, { language, timeoutMs: Math.min(60_000, left - 8_000) }) : null;
    if (modelAnswer) {
      evaluation.modelOutline = modelAnswer.structure;
      evaluation.modelAnswer = modelAnswer.answer;
      evaluation.modelAnswerLang = language;
    }
    const { data: completion, error: saveError } = await db.rpc("capf_p2_complete_paid_evaluation", {
      p_user: user.id, p_id: evaluationId,
      p_answer: mode === "typed" ? answerText : evaluation.transcription,
      p_word_count: evaluation.wordCount, p_result: evaluation, p_score: evaluation.total,
      p_model: capfP2Model(), p_input_tokens: marked.inputTokens, p_output_tokens: marked.outputTokens,
    });
    if (saveError) throw saveError;
    if (completion?.status === "insufficient") return fail(402, "Your wallet balance changed. No coins were charged for this evaluation.", "INSUFFICIENT_COINS");
    if (completion?.status !== "completed") return fail(503, "Unable to save your evaluation. No coins were charged.", "UNAVAILABLE");
    return NextResponse.json({ id: evaluationId, evaluation: completion.evaluation }, { headers: NO_STORE });
  } catch (error) {
    // Log the cause (never the answer text) so failures can be diagnosed from the runtime logs.
    console.error("capf-p2 evaluation failed", { mode, question: target.question, model: capfP2Model(), reason: error instanceof Error ? error.message : String(error) });
    // Failed attempts do not count towards the daily limit.
    await db.from("capf_p2_evaluations").update({ status: "FAILED" }).eq("id", evaluationId).eq("user_id", user.id).eq("status", "PENDING");
    if (error instanceof EvaluatorUnavailable) return fail(503, "The evaluator is not available right now.", "UNAVAILABLE");
    if (error instanceof EvaluatorBusy) return fail(503, "The evaluator is busy right now. Please try again in a few minutes; this attempt was not counted.", "BUSY");
    return fail(502, "We could not confirm this evaluation. Check your evaluation history before retrying.", "EVALUATION_FAILED");
  }
}



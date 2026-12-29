import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient as createUserClient } from "@/lib/supabase/server";
import {
  CAPF_P2_DEFAULT_DAILY_LIMIT,
  CAPF_P2_DEFAULT_GEMINI_MODEL,
  CAPF_P2_DEFAULT_MODEL,
  CAPF_P2_CUSTOM_PART,
  evaluationTool,
  mergeMarkings,
  modelAnswerPrompt,
  modelAnswerSystemPrompt,
  modelAnswerTool,
  normaliseEvaluation,
  normaliseModelAnswer,
  parseMarkers,
  systemPrompt,
  userPrompt,
  type CapfP2Marker,
  type CapfP2Target,
  type ImageInput,
} from "@/lib/capf-p2-evaluator";

export function capfP2Admin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Evaluator database is not configured");
  return createAdminClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function capfP2User() {
  const client = await createUserClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
}

export function capfP2DailyLimit(): number {
  const n = Number(process.env.CAPF_P2_DAILY_LIMIT);
  return Number.isInteger(n) && n > 0 && n <= 100 ? n : CAPF_P2_DEFAULT_DAILY_LIMIT;
}

const keyFor = (provider: CapfP2Marker["provider"]) => (provider === "gemini" ? process.env.GEMINI_API_KEY : process.env.ANTHROPIC_API_KEY);

/**
 * Who marks each answer. CAPF_P2_MARKERS lists them, for example
 * "claude:claude-haiku-5-5,gemini:gemini-3.8-flash"; markers whose API key is not set are skipped.
 * Without it: Claude and Gemini when both keys are set (two different examiners), otherwise the
 * one configured model marks twice. CAPF_P2_MODEL still overrides that single model.
 */
export function capfP2Markers(): CapfP2Marker[] {
  const listed = parseMarkers(process.env.CAPF_P2_MARKERS).filter((m) => keyFor(m.provider));
  if (listed.length > 0) return listed.length === 1 ? [listed[0], listed[0]] : listed;
  const claude: CapfP2Marker = { provider: "claude", model: CAPF_P2_DEFAULT_MODEL };
  const gemini: CapfP2Marker = { provider: "gemini", model: CAPF_P2_DEFAULT_GEMINI_MODEL };
  if (process.env.GEMINI_API_KEY && process.env.ANTHROPIC_API_KEY && !process.env.CAPF_P2_MODEL) return [claude, gemini];
  const only = process.env.GEMINI_API_KEY ? gemini : process.env.ANTHROPIC_API_KEY ? claude : null;
  if (!only) return [];
  const one = process.env.CAPF_P2_MODEL ? { ...only, model: process.env.CAPF_P2_MODEL } : only;
  return [one, one];
}

/** The models that mark, as stored with each evaluation and written to the logs. */
export function capfP2Model(): string {
  const models = [...new Set(capfP2Markers().map((m) => m.model))];
  return models.join("+") || "none";
}

export class EvaluatorUnavailable extends Error {}
/** The provider is overloaded, rate-limited or too slow right now; the student can try again later. */
export class EvaluatorBusy extends Error {}

interface CallResult { input: unknown; inputTokens: number | null; outputTokens: number | null }
export interface ModelResult extends CallResult {
  /** Each independent marking that counted: which model, and its total out of 20. */
  markings?: { model: string; total: number }[];
  /** Preview only: every calibration model's marks, tokens and time, for comparison with the founder's marks. */
  calibration?: CalibrationRow[];
}
export interface CalibrationRow { model: string; total?: number; scores?: Record<string, number>; inputTokens?: number | null; outputTokens?: number | null; ms: number; error?: string }
type EvalOpts = { mode: "typed" | "photo"; answerText?: string; wordCount: number | null; images?: ImageInput[] };

/** Each marking must finish inside this; a third marking and the model answer only start if time is left. */
const MARK_TIMEOUT_MS = 75_000;
const ROUTE_BUDGET_MS = 165_000;
/** Totals further apart than this get a third, deciding marking. */
export const CAPF_P2_DISAGREEMENT = 2;

async function markOnce(marker: CapfP2Marker, target: CapfP2Target, opts: EvalOpts, timeoutMs: number) {
  const started = Date.now();
  const result = marker.provider === "gemini" ? await callGemini(marker.model, target, opts, timeoutMs) : await callClaude(marker.model, target, opts, timeoutMs);
  // Throws if a criterion is missing, so a broken marking is never averaged in.
  const total = normaliseEvaluation(result.input, target.question, { typedWordCount: opts.wordCount }).total;
  return { ...result, model: marker.model, total, ms: Date.now() - started };
}

/**
 * Mark one answer twice, independently, and a third time if the two totals differ by more than
 * CAPF_P2_DISAGREEMENT. The two closest markings are averaged criterion by criterion. If one
 * marking fails, the other still counts. Only the question, the rubric and the answer (text or
 * photos) are sent: never the student's name, email or account id.
 */
export async function evaluateWithModel(target: CapfP2Target, opts: EvalOpts): Promise<ModelResult> {
  const started = Date.now();
  const markers = capfP2Markers();
  if (markers.length === 0) throw new EvaluatorUnavailable("No evaluator API key is set");
  const calibrate = process.env.VERCEL_ENV === "preview" ? parseMarkers(process.env.CAPF_P2_CALIBRATE).filter((m) => keyFor(m.provider)) : [];
  const calibrationJob = Promise.all(calibrate.map(async (m): Promise<CalibrationRow> => {
    const t0 = Date.now();
    try {
      const r = await markOnce(m, target, opts, MARK_TIMEOUT_MS);
      const e = normaliseEvaluation(r.input, target.question, { typedWordCount: opts.wordCount });
      return { model: m.model, total: e.total, scores: Object.fromEntries(e.criteria.map((c) => [c.id, c.score])), inputTokens: r.inputTokens, outputTokens: r.outputTokens, ms: r.ms };
    } catch (error) {
      return { model: m.model, ms: Date.now() - t0, error: error instanceof Error ? error.message : String(error) };
    }
  }));

  const settled = await Promise.allSettled(markers.slice(0, 2).map((m) => markOnce(m, target, opts, MARK_TIMEOUT_MS)));
  const ok = settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  const failures = settled.flatMap((s) => (s.status === "rejected" ? [s.reason] : []));
  for (const f of failures) console.error("capf-p2 marking failed", { reason: f instanceof Error ? f.message : String(f) });

  const elapsed = Date.now() - started;
  if (ok.length === 2 && Math.abs(ok[0].total - ok[1].total) > CAPF_P2_DISAGREEMENT && elapsed < ROUTE_BUDGET_MS - MARK_TIMEOUT_MS) {
    const third = markers[2] ?? markers[0];
    try { ok.push(await markOnce(third, target, opts, Math.min(MARK_TIMEOUT_MS, ROUTE_BUDGET_MS - elapsed - 10_000))); }
    catch (error) { console.error("capf-p2 third marking failed", { reason: error instanceof Error ? error.message : String(error) }); }
  }
  const calibration = calibrate.length ? await calibrationJob : undefined;

  if (ok.length === 0) {
    const busy = failures.find((f) => f instanceof EvaluatorBusy);
    throw busy ?? failures[0] ?? new Error("No marking returned");
  }
  const merged = mergeMarkings(ok.map((o) => o.input), target.question, { typedWordCount: opts.wordCount });
  const sum = (k: "inputTokens" | "outputTokens") => ok.reduce<number | null>((n, o) => (o[k] == null ? n : (n ?? 0) + (o[k] as number)), null);
  return {
    input: merged.raw,
    inputTokens: sum("inputTokens"),
    outputTokens: sum("outputTokens"),
    markings: merged.used.map((i) => ({ model: ok[i].model, total: ok[i].total })),
    ...(calibration ? { calibration } : {}),
  };
}

const GEMINI_SAFETY = ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"]
  // Essays on war, terrorism and security are normal exam topics; block only clearly harmful output.
  .map((category) => ({ category, threshold: "BLOCK_ONLY_HIGH" }));

/** Gemini 3.8 Flash accepts low, medium or high. Low keeps a marking well inside the time limit. */
function geminiThinking(): string {
  const v = process.env.CAPF_P2_GEMINI_THINKING;
  return v === "medium" || v === "high" ? v : "low";
}

/** One structured-output call to the Gemini API (generateContent). Throws on any failure. */
async function geminiJson(modelName: string, system: string, parts: unknown[], schema: unknown, maxOutputTokens: number, what: string, timeoutMs: number): Promise<CallResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new EvaluatorUnavailable("GEMINI_API_KEY is not set");
  const controller = new AbortController();
  const deadline = Date.now() + timeoutMs;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const model = encodeURIComponent(modelName);
    const request = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts }],
        safetySettings: GEMINI_SAFETY,
        generationConfig: { responseMimeType: "application/json", responseJsonSchema: schema, temperature: 0.2, maxOutputTokens, thinkingConfig: { thinkingLevel: geminiThinking() } },
      }),
    });
    // Google often answers 500/503 when the model is overloaded; these pass in seconds, so retry
    // twice with a short pause, but only while there is time left.
    let res = await request();
    for (const pause of [2_000, 6_000]) {
      if (res.status !== 500 && res.status !== 503) break;
      if (Date.now() + pause + 20_000 > deadline) break;
      await new Promise((resolve) => setTimeout(resolve, pause));
      res = await request();
    }
    if (res.status === 500 || res.status === 503) throw new EvaluatorBusy(`Gemini is overloaded (${res.status} after retries)`);
    if (res.status === 429) throw new EvaluatorBusy("Gemini rate limit reached");
    if (!res.ok) throw new Error(`Gemini API ${res.status}`);
    const body = (await res.json()) as {
      candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
    };
    const text = (body.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("");
    const finish = body.candidates?.[0]?.finishReason ?? "none";
    const thoughts = body.usageMetadata?.thoughtsTokenCount;
    if (!text) throw new Error(`No ${what} returned (finish ${finish}, thoughts ${thoughts ?? "?"}, output ${body.usageMetadata?.candidatesTokenCount ?? "?"})`);
    if (finish === "MAX_TOKENS") throw new Error(`${what} cut off at the output limit (thoughts ${thoughts ?? "?"})`);
    const out = body.usageMetadata?.candidatesTokenCount;
    // Thinking is billed as output, so count it in the stored output tokens.
    return { input: JSON.parse(text), inputTokens: body.usageMetadata?.promptTokenCount ?? null, outputTokens: out == null && thoughts == null ? null : (out ?? 0) + (thoughts ?? 0) };
  } catch (error) {
    if ((error as Error)?.name === "AbortError") throw new EvaluatorBusy(`Gemini did not answer within ${Math.round(timeoutMs / 1000)} seconds (${what})`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

const imageParts = (images?: ImageInput[]) => (images ?? []).map((img) => ({ inlineData: { mimeType: img.mediaType, data: img.data } }));

export async function callGemini(model: string, target: CapfP2Target, opts: EvalOpts, timeoutMs = MARK_TIMEOUT_MS): Promise<CallResult> {
  const tool = evaluationTool(target.question);
  const parts = [...imageParts(opts.images), { text: userPrompt(target, { mode: opts.mode, wordCount: opts.wordCount, answerText: opts.answerText }) }];
  const system = `${systemPrompt()}\n\nReturn only the JSON object described by the response schema (${tool.description})`;
  return geminiJson(model, system, parts, tool.input_schema, opts.mode === "photo" ? 16000 : 8000, "evaluation", timeoutMs);
}

/** One forced tool call to the Claude Messages API. Throws on any failure. */
async function claudeTool(model: string, system: string, content: unknown[], tool: { name: string; description: string; input_schema: unknown }, maxTokens: number, what: string, timeoutMs: number): Promise<CallResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new EvaluatorUnavailable("ANTHROPIC_API_KEY is not set");
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model, max_tokens: maxTokens, system, tools: [tool], tool_choice: { type: "tool", name: tool.name }, messages: [{ role: "user", content }] }),
    });
    if (res.status === 429 || res.status === 529 || res.status === 503 || res.status === 500) throw new EvaluatorBusy(`Claude is busy (${res.status})`);
    if (!res.ok) throw new Error(`Claude API ${res.status}`);
    const body = (await res.json()) as { content?: { type: string; name?: string; input?: unknown }[]; usage?: { input_tokens?: number; output_tokens?: number } };
    const call = body.content?.find((c) => c.type === "tool_use" && c.name === tool.name);
    if (!call) throw new Error(`No ${what} returned`);
    return { input: call.input, inputTokens: body.usage?.input_tokens ?? null, outputTokens: body.usage?.output_tokens ?? null };
  } catch (error) {
    if ((error as Error)?.name === "AbortError") throw new EvaluatorBusy(`Claude did not answer within ${Math.round(timeoutMs / 1000)} seconds (${what})`);
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function callClaude(model: string, target: CapfP2Target, opts: EvalOpts, timeoutMs = MARK_TIMEOUT_MS): Promise<CallResult> {
  const tool = evaluationTool(target.question);
  const content: unknown[] = [
    ...(opts.images ?? []).map((img) => ({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.data } })),
    { type: "text", text: userPrompt(target, { mode: opts.mode, wordCount: opts.wordCount, answerText: opts.answerText }) },
  ];
  return claudeTool(model, systemPrompt(), content, tool, opts.mode === "photo" ? 8000 : 6000, "evaluation", timeoutMs);
}

/**
 * The model structure and model answer for the question, in the student's language. Written after
 * the marking, never alongside it. It depends only on the question and the language, so for a past
 * paper question one already written for any student is reused. Returns null on any failure; the
 * marks are still shown.
 */
export async function modelAnswerWithModel(target: CapfP2Target, req: { language: "en" | "hi"; timeoutMs: number }): Promise<{ structure: string[]; answer: string } | null> {
  try {
    if (!target.custom && target.part !== CAPF_P2_CUSTOM_PART) {
      const { data } = await capfP2Admin().from("capf_p2_evaluations").select("result")
        .eq("exam_year", target.year).eq("question", target.question).eq("part", target.part).eq("status", "COMPLETED")
        .eq("result->>modelAnswerLang", req.language).not("result->>modelAnswer", "is", null)
        .order("completed_at", { ascending: false }).limit(1).maybeSingle<{ result: { modelOutline?: unknown; modelAnswer?: unknown } }>();
      const saved = normaliseModelAnswer({ model_structure: data?.result?.modelOutline, model_answer: data?.result?.modelAnswer });
      if (saved.answer) return saved;
    }
    const marker = capfP2Markers()[0];
    if (!marker) return null;
    const tool = modelAnswerTool();
    const prompt = modelAnswerPrompt(target, req.language);
    const result = marker.provider === "gemini"
      ? await geminiJson(marker.model, `${modelAnswerSystemPrompt()}\n\nReturn only the JSON object described by the response schema (${tool.description})`, [{ text: prompt }], tool.input_schema, 12000, "model answer", req.timeoutMs)
      : await claudeTool(marker.model, modelAnswerSystemPrompt(), [{ type: "text", text: prompt }], tool, 4000, "model answer", req.timeoutMs);
    const model = normaliseModelAnswer(result.input);
    return model.answer ? model : null;
  } catch (error) {
    console.error("capf-p2 model answer failed", { question: target.question, reason: error instanceof Error ? error.message : String(error) });
    return null;
  }
}

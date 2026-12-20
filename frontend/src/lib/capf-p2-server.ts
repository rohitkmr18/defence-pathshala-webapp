import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient as createUserClient } from "@/lib/supabase/server";
import {
  CAPF_P2_DEFAULT_DAILY_LIMIT,
  CAPF_P2_DEFAULT_GEMINI_MODEL,
  CAPF_P2_DEFAULT_MODEL,
  evaluationTool,
  systemPrompt,
  userPrompt,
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

/** Which AI marks answers: Gemini (free tier, founder's choice) when its key is set, else Claude. */
export function capfP2Provider(): "gemini" | "claude" | null {
  if (process.env.GEMINI_API_KEY) return "gemini";
  if (process.env.ANTHROPIC_API_KEY) return "claude";
  return null;
}

export function capfP2Model(): string {
  return process.env.CAPF_P2_MODEL || (capfP2Provider() === "claude" ? CAPF_P2_DEFAULT_MODEL : CAPF_P2_DEFAULT_GEMINI_MODEL);
}

export class EvaluatorUnavailable extends Error {}
/** The free-tier quota is used up for now; the student can try again later. */
export class EvaluatorBusy extends Error {}

interface ModelResult { input: unknown; inputTokens: number | null; outputTokens: number | null }
type EvalOpts = { mode: "typed" | "photo"; answerText?: string; wordCount: number | null; images?: ImageInput[] };

/**
 * Mark one answer with whichever AI is configured. Only the question, the rubric and the
 * answer (text or photos) are sent: never the student's name, email or account id.
 */
export async function evaluateWithModel(target: CapfP2Target, opts: EvalOpts): Promise<ModelResult> {
  const provider = capfP2Provider();
  if (provider === "gemini") return callGemini(target, opts);
  if (provider === "claude") return callClaude(target, opts);
  throw new EvaluatorUnavailable("No evaluator API key is set");
}

const GEMINI_SAFETY = ["HARM_CATEGORY_HARASSMENT", "HARM_CATEGORY_HATE_SPEECH", "HARM_CATEGORY_SEXUALLY_EXPLICIT", "HARM_CATEGORY_DANGEROUS_CONTENT"]
  // Essays on war, terrorism and security are normal exam topics; block only clearly harmful output.
  .map((category) => ({ category, threshold: "BLOCK_ONLY_HIGH" }));

/** One structured-output call to the Gemini API (generateContent). Throws on any failure. */
export async function callGemini(target: CapfP2Target, opts: EvalOpts): Promise<ModelResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new EvaluatorUnavailable("GEMINI_API_KEY is not set");
  const tool = evaluationTool(target.question);
  const parts: unknown[] = [
    ...(opts.images ?? []).map((img) => ({ inlineData: { mimeType: img.mediaType, data: img.data } })),
    { text: userPrompt(target, { mode: opts.mode, wordCount: opts.wordCount, answerText: opts.answerText }) },
  ];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 170_000);
  try {
    const model = encodeURIComponent(capfP2Model());
    const request = () => fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: `${systemPrompt()}\n\nReturn only the JSON object described by the response schema (${tool.description})` }] },
        contents: [{ role: "user", parts }],
        safetySettings: GEMINI_SAFETY,
        generationConfig: {
          responseMimeType: "application/json",
          responseJsonSchema: tool.input_schema,
          temperature: 0.2,
          maxOutputTokens: opts.mode === "photo" ? 20000 : 12000,
        },
      }),
    });
    // Google's free tier often answers 500/503 when the model is overloaded; these pass in
    // seconds, so retry twice with a short pause before giving up (all within the 170 s limit).
    let res = await request();
    for (const pause of [2_000, 6_000]) {
      if (res.status !== 500 && res.status !== 503) break;
      await new Promise((resolve) => setTimeout(resolve, pause));
      res = await request();
    }
    if (res.status === 503) throw new EvaluatorBusy("Gemini is overloaded (503 after retries)");
    if (res.status === 429) throw new EvaluatorBusy("Gemini free-tier limit reached");
    if (!res.ok) throw new Error(`Gemini API ${res.status}`);
    const body = (await res.json()) as {
      candidates?: { finishReason?: string; content?: { parts?: { text?: string; thought?: boolean }[] } }[];
      usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
    };
    const text = (body.candidates?.[0]?.content?.parts ?? []).filter((p) => !p.thought && typeof p.text === "string").map((p) => p.text).join("");
    const finish = body.candidates?.[0]?.finishReason ?? "none";
    if (!text) throw new Error(`No evaluation returned (finish ${finish}, thoughts ${body.usageMetadata?.thoughtsTokenCount ?? "?"}, output ${body.usageMetadata?.candidatesTokenCount ?? "?"})`);
    if (finish === "MAX_TOKENS") throw new Error(`Evaluation cut off at the output limit (thoughts ${body.usageMetadata?.thoughtsTokenCount ?? "?"})`);
    return { input: JSON.parse(text), inputTokens: body.usageMetadata?.promptTokenCount ?? null, outputTokens: body.usageMetadata?.candidatesTokenCount ?? null };
  } catch (error) {
    if ((error as Error)?.name === "AbortError") throw new Error("Gemini did not answer within 170 seconds");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** One forced tool call to the Claude Messages API. Throws on any failure. */
export async function callClaude(target: CapfP2Target, opts: EvalOpts): Promise<ModelResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new EvaluatorUnavailable("ANTHROPIC_API_KEY is not set");
  const tool = evaluationTool(target.question);
  const content: unknown[] = [
    ...(opts.images ?? []).map((img) => ({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.data } })),
    { type: "text", text: userPrompt(target, { mode: opts.mode, wordCount: opts.wordCount, answerText: opts.answerText }) },
  ];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 110_000);
  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({
        model: capfP2Model(),
        max_tokens: opts.mode === "photo" ? 8000 : 6000,
        system: systemPrompt(),
        tools: [tool],
        tool_choice: { type: "tool", name: tool.name },
        messages: [{ role: "user", content }],
      }),
    });
    if (!res.ok) throw new Error(`Claude API ${res.status}`);
    const body = (await res.json()) as { content?: { type: string; name?: string; input?: unknown }[]; usage?: { input_tokens?: number; output_tokens?: number } };
    const call = body.content?.find((c) => c.type === "tool_use" && c.name === tool.name);
    if (!call) throw new Error("No evaluation returned");
    return { input: call.input, inputTokens: body.usage?.input_tokens ?? null, outputTokens: body.usage?.output_tokens ?? null };
  } finally {
    clearTimeout(timer);
  }
}

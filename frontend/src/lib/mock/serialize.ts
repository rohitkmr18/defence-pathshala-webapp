const KEYS = ["A", "B", "C", "D"] as const;
/** A reading passage shared by several questions (English RC). The id groups questions in the player. */
export type MockPassage = { id: string; title?: string; text: string };
export type MockStem = { text: string; statements?: string[]; passage?: MockPassage };
const PASSAGE_ID = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_PASSAGE_CHARS = 6000;
export type MockLearnerQuestion = {
  id: string;
  number: number;
  subject: string;
  stem: MockStem;
  options: { key: (typeof KEYS)[number]; text: string }[];
};

const nonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim().length > 0;

/** Untrusted stored JSON is projected into an allow-listed learner payload.
 *  Only stem.text, optional stem.statements, optional stem.passage {id,title,text} and option text
 *  are copied; every other key
 *  (correct_option, explanation, derivation_type, parent_pyq_ids, validation, ...) is dropped. */
export function sanitizeMockQuestion(
  id: string, number: number, subject: string, stem: unknown, options: unknown,
): MockLearnerQuestion {
  if (!stem || typeof stem !== "object" || Array.isArray(stem)) throw new Error("Invalid stem");
  const s = stem as Record<string, unknown>;
  if (!nonEmpty(s.text)) throw new Error("Invalid stem text");
  let statements: string[] | undefined;
  if (s.statements !== undefined) {
    if (!Array.isArray(s.statements) || !s.statements.length || !s.statements.every(nonEmpty)) throw new Error("Invalid statements");
    statements = (s.statements as string[]).map((x) => x.trim());
  }
  let passage: MockPassage | undefined;
  if (s.passage !== undefined) {
    const p = s.passage as Record<string, unknown> | null;
    if (!p || typeof p !== "object" || Array.isArray(p)) throw new Error("Invalid passage");
    if (typeof p.id !== "string" || !PASSAGE_ID.test(p.id)) throw new Error("Invalid passage id");
    if (!nonEmpty(p.text) || p.text.length > MAX_PASSAGE_CHARS) throw new Error("Invalid passage text");
    if (p.title !== undefined && !nonEmpty(p.title)) throw new Error("Invalid passage title");
    passage = { id: p.id, text: p.text.trim(), ...(p.title !== undefined ? { title: (p.title as string).trim() } : {}) };
  }
  if (!Array.isArray(options) || options.length !== 4) throw new Error("Invalid option count");
  const opts = KEYS.map((key, i) => {
    const raw = options[i] as unknown;
    const text = typeof raw === "string" ? raw
      : raw && typeof raw === "object" && !Array.isArray(raw) ? (raw as Record<string, unknown>).text : undefined;
    if (!nonEmpty(text)) throw new Error("Invalid option");
    return { key, text };
  });
  const out: MockStem = { text: s.text };
  if (statements) out.statements = statements;
  if (passage) out.passage = passage;
  return { id, number, subject, stem: out, options: opts };
}

/** Explanation JSON is shown only post-submission; copy its text field alone. */
export function mockExplanationText(value: unknown): string | null {
  return value && typeof value === "object" && !Array.isArray(value) && nonEmpty((value as Record<string, unknown>).text)
    ? (value as { text: string }).text : null;
}

/** Reference sources for the answer card, released with the explanation after submission only.
 *  Accepts explanation.sources as an array of 1-6 non-empty strings (each at most 300 characters). */
export function mockExplanationSources(value: unknown): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const raw = (value as Record<string, unknown>).sources;
  if (!Array.isArray(raw)) return [];
  return raw.filter(nonEmpty).map((x) => x.trim().slice(0, 300)).slice(0, 6);
}

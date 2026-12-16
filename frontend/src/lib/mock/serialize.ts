const KEYS = ["A", "B", "C", "D"] as const;
/** A reading passage shared by several questions (English RC). The id groups questions in the player. */
export type MockPassage = { id: string; title?: string; text: string };
export type MockStem = { text: string; statements?: string[]; passage?: MockPassage };
const PASSAGE_ID = /^[A-Za-z0-9_-]{1,64}$/;
const MAX_PASSAGE_CHARS = 6000;
export type MockLanguage = "en" | "hi";
type BilingualText = Record<MockLanguage,string>;
export type MockLearnerQuestion = {
  translations?: { stem: BilingualText; options?: Record<(typeof KEYS)[number], BilingualText>; context?: BilingualText & {id:string} };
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
  const translated = readBilingual(s.bilingual);
  const hasOptionTranslations = options.some((option: unknown) => !!option && typeof option === "object" && !Array.isArray(option) && "bilingual" in option);
  let translatedOptions: Record<(typeof KEYS)[number], BilingualText> | undefined;
  if (hasOptionTranslations) {
    if (!translated) throw new Error("Option translations require a translated stem");
    const entries = opts.map(({key, text}, index) => {
      const raw = options[index];
      const textByLanguage = raw && typeof raw === "object" ? readBilingual(raw.bilingual) : undefined;
      if (!textByLanguage || textByLanguage.en !== text) throw new Error("Invalid option translation");
      return [key, textByLanguage] as const;
    });
    translatedOptions = Object.fromEntries(entries) as Record<(typeof KEYS)[number], BilingualText>;
  }
  const context = readBilingual(s.shared_context);
  const contextId = s.shared_context_id;
  const translations = translated ? { stem:translated, ...(translatedOptions ? {options:translatedOptions} : {}), ...(context && typeof contextId === "string" && PASSAGE_ID.test(contextId) ? {context:{id:contextId, ...context}} : {}) } : undefined;
  return { id, number, subject, stem: out, options: opts, ...(translations ? {translations} : {}) };
}

function readBilingual(raw:unknown):BilingualText|undefined {
  if (!raw || typeof raw!=="object" || Array.isArray(raw)) return;
  const {en,hi}=raw as Record<string,unknown>;
  if (nonEmpty(en) && nonEmpty(hi)) return {en,hi};
}

export function localizeMockQuestion(q:MockLearnerQuestion, language:MockLanguage):MockLearnerQuestion {
  if (!q.translations) return q;
  const {stem,context,options:translatedOptions}=q.translations;
  const options = language==="en" ? q.options : q.options.map(o=>({...o,text:translatedOptions?.[o.key].hi ?? localizeNdaOption(o.text)}));
  return {...q, options, stem:{text:stem[language], ...(context ? {passage:{id:context.id,title:language==="hi"?"साझा निर्देश":"Shared instructions",text:context[language]}} : {})}};
}

// Only the finite, reviewed prose patterns used by these papers are translated.
// Mathematical expressions keep their original notation and answer letter.
const NDA_OPTION_HINDI: Readonly<Record<string,string>> = {
 "1 only":"केवल 1", "2 only":"केवल 2", "Both 1 and 2":"1 और 2 दोनों", "Neither 1 nor 2":"न तो 1, न ही 2",
 "1 and 2 only":"केवल 1 और 2", "1 and 3 only":"केवल 1 और 3", "2 and 3 only":"केवल 2 और 3", "1, 2 and 3":"1, 2 और 3",
 "At 0 only":"केवल 0 पर", "At 2 only":"केवल 2 पर", "At both 0 and 2":"0 और 2 दोनों पर", "At neither 0 nor 2":"न 0 पर, न 2 पर",
 "Both are equal":"दोनों बराबर हैं", "Cannot be determined":"निर्धारित नहीं किया जा सकता",
 "First dataset":"पहला आँकड़ा-समूह", "Second dataset":"दूसरा आँकड़ा-समूह", "Infinitely many":"अनंत संख्या में",
};
function localizeNdaOption(text:string) {
 const exact=NDA_OPTION_HINDI[text.trim()];
 if (exact) return exact;
 return text.replace(/ units$/, " इकाई").replace(/ throughout$/, " पूरे अंतराल में")
   .replace(/(^[$]y=x\^[24][$]) for ([$]-1<x<-1\/2[$]), then ([$]y=x\^[24][$])$/u, "$2 के लिए $1, फिर $3");
}

/** Explanation JSON is shown only post-submission; copy its text field alone. */
export function mockExplanationText(value: unknown): string | null {
  return value && typeof value === "object" && !Array.isArray(value) && nonEmpty((value as Record<string, unknown>).text)
    ? (value as { text: string }).text : null;
}

/** Translated explanation, never sent to the in-progress player. */
export function mockExplanationHindi(value: unknown): string | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;
  const localized = readBilingual((value as Record<string, unknown>).bilingual);
  return localized?.en === mockExplanationText(value) ? localized?.hi : undefined;
}

/** Reference sources for the answer card, released with the explanation after submission only.
 *  Accepts explanation.sources as an array of 1-6 non-empty strings (each at most 300 characters). */
export function mockExplanationSources(value: unknown): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  const raw = (value as Record<string, unknown>).sources;
  if (!Array.isArray(raw)) return [];
  return raw.filter(nonEmpty).map((x) => x.trim().slice(0, 300)).slice(0, 6);
}

/** Course questions are plain text. Two things still need tidying before a learner reads them. */
const plainMath = (s: string) => s.replace(/\\times/g, "×").replace(/\\cdot/g, "·").replace(/\\div/g, "÷").replace(/_\{?(\w+)\}?/g, "$1").trim();

/**
 * 1. A few explanations carry \( … \) around simple arithmetic: shown as normal text.
 * 2. "Consider these statements. 1. … 2. … Which is correct?" gets a line per statement, as in the exam.
 * Render with whitespace-pre-line.
 */
export function quizText(raw: string): string {
  const text = raw.replace(/\\\((.*?)\\\)/g, (_, inner: string) => plainMath(inner));
  if (!/(^|\s)1\. \S.*\s2\. \S/.test(text)) return text;
  return text
    .replace(/ (?=[1-9]\. \S)/g, "\n")
    .replace(/ (?=(?:Which|Select|Choose|How many|What)\b[^.?!]*[?.:]?$)/, "\n");
}

/** Splits "consider the following statements" questions, so each statement and the closing question show on their own. */
export type ParsedQuestion = { intro: string | null; statements: string[]; prompt: string };

const DEFAULT_PROMPT = "Which of the statements given above is/are correct?";

export function parseQuestion(text: string): ParsedQuestion {
  const start = text.match(/^([\s\S]*?):\s*1\.\s*/);
  if (!start) return { intro: null, statements: [], prompt: text };

  const intro = start[1]?.trim() || null;
  const remainder = text.slice(start[0].length);
  const closing = remainder.match(/\s+(Which|Select|How|What)\b[\s\S]*$/);
  let rest = closing ? remainder.slice(0, closing.index) : remainder;
  let prompt = closing ? closing[0].trim() : "";

  // Cut only at the next number in order: a year that ends a statement ("the Competition Act, 2002.") is not a new one.
  const statements: string[] = [];
  for (let n = 2; ; n += 1) {
    const next = rest.match(new RegExp(`\\s${n}\\.\\s`));
    if (!next || next.index === undefined) break;
    statements.push(rest.slice(0, next.index).trim());
    rest = rest.slice(next.index + next[0].length);
  }
  rest = rest.trim();
  // A closing question in other words ("India and Canada are both members of which...") sits on its own line.
  const line = prompt ? -1 : rest.indexOf("\n");
  if (line > 0) { prompt = rest.slice(line).trim(); rest = rest.slice(0, line).trim(); }
  statements.push(rest);

  return { intro, statements: statements.filter(Boolean), prompt: prompt || DEFAULT_PROMPT };
}

/**
 * Markdown reads a line straight after "3. ..." as part of item 3, which hides the closing question inside
 * the last statement. A blank line before that last line keeps it apart; the words stay exactly as approved.
 */
export function separateClosingQuestion(source: string): string {
  const lines = source.trimEnd().split("\n");
  const last = lines.length - 1;
  const numbered = (line: string) => /^\s*\d+[.)]\s/.test(line);
  if (last < 1 || !lines[last].trim() || numbered(lines[last]) || !numbered(lines[last - 1])) return source;
  return [...lines.slice(0, last), "", lines[last]].join("\n");
}

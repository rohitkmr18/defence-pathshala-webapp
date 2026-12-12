export type MatchList = { title: string; items: { label: string; text: string }[] };
export type MatchStem = { intro: string; left: MatchList; right: MatchList; prompt?: string };

const HEADER = /^((?:List|सूची)[ \t]*[-–—]?[ \t]*(II|I))(?=[ \t:(：]|$)[ \t]*(?:\(([^)\n]+)\))?[ \t]*(?:[:：][ \t]*(.*))?$/i;
const LABEL = /^(?:\(([A-FP-Sa-fp-s1-6१-६])\)|([A-FP-Sa-fp-s1-6१-६])\.)[ \t]+(\S[\s\S]*)$/;
const ITEM_BREAK = /;[ \t]*(?=(?:\([A-FP-Sa-fp-s1-6१-६]\)|[A-FP-Sa-fp-s1-6१-६]\.)[ \t])/;
const PROMPT = /^(?:Select the correct answer using the code given below|Select the correct matching)[.:]?$|^सही मिलान चुनिए[।.]?$/i;
const LABEL_SEQUENCES = ["ABCDEF", "abcdef", "PQRS", "pqrs", "123456", "१२३४५६"];

function listItems(lines: readonly string[]): MatchList["items"] | null {
  const out: MatchList["items"] = [];
  for (const line of lines.filter(Boolean)) {
    for (const part of line.split(ITEM_BREAK)) {
      const m = LABEL.exec(part.trim());
      if (!m) return null;
      out.push({ label: m[1] ?? m[2], text: m[3].trim() });
    }
  }
  return out.length >= 2
    && LABEL_SEQUENCES.some((sequence) => out.map(({ label }) => label).join("") === sequence.slice(0, out.length))
    ? out : null;
}

function parseLines(lines: string[]): MatchStem | null {
  // Some Hindi introductions mention the list names. Match complete heading lines only.
  const headings = lines.flatMap((line, index) => {
    const match = HEADER.exec(line.trim());
    return match ? [{ index, match }] : [];
  });
  if (headings.length !== 2) return null;
  const [a, b] = headings;
  if (a.match[2].toUpperCase() !== "I" || b.match[2].toUpperCase() !== "II") return null;
  const intro = lines.slice(0, a.index).join("\n").trim();
  if (!intro) return null;

  const remaining = lines.slice(b.index + 1).map((line) => line.trim());
  while (remaining.at(-1) === "") remaining.pop();
  const prompt = remaining.at(-1) && PROMPT.test(remaining.at(-1)!) ? remaining.pop() : undefined;
  const left = listItems([a.match[4]?.trim() ?? "", ...lines.slice(a.index + 1, b.index).map((line) => line.trim())]);
  const right = listItems([b.match[4]?.trim() ?? "", ...remaining]);
  if (!left || !right) return null;
  const title = (m: RegExpExecArray) => m[3] ? `${m[1]} (${m[3]})` : m[1];
  return { intro, left: { title: title(a.match), items: left }, right: { title: title(b.match), items: right }, ...(prompt ? { prompt } : {}) };
}

function parseInline(text: string): MatchStem | null {
  // Only split at explicit headings bounded by a sentence, never at a mention inside the prose.
  const headers = [...text.matchAll(/(?<=[.!?।])[ \t]+((?:List|सूची)[ \t]*[-–—]?[ \t]*(?:II|I)[ \t]*[:：])[ \t]*/gi)];
  if (headers.length !== 2) return null;
  const [a, b] = headers;
  const aStart = a.index + a[0].indexOf(a[1]);
  const bStart = b.index + b[0].indexOf(b[1]);
  const tail = /(?:[.!?।])[ \t]+((?:Select the correct matching[.]?|सही मिलान चुनिए[।.]?))[ \t]*$/i.exec(text);
  if (!tail || tail.index < bStart) return null;
  return parseLines([
    text.slice(0, aStart).trim(),
    text.slice(aStart, bStart).trim(),
    text.slice(bStart, tail.index + 1).trim(),
    tail[1],
  ]);
}

/** Parse a verified two-list layout. Any unrecognized structure returns null so the renderer keeps
 * the entire original stem; never guess which other text to drop. */
export function parseMatchStem(text: string): MatchStem | null {
  const lines = text.split(/\r?\n/);
  return lines.length > 1 ? parseLines(lines) : parseInline(text);
}

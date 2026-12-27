import { normalizeLineBreaks } from "./escaped-line-breaks";

type MatchingEntry = { label: string; text: string };
type MatchingList = { heading: string; entries: MatchingEntry[] };
type MatchingStem = { lead: string; columns: [MatchingList, MatchingList]; closing: string };

const markerBody = String.raw`(?:\(([1-9A-Ha-hP-Sp-s])\)|([1-9A-Ha-hP-Sp-s])[.)])`;
const marker = new RegExp("^" + markerBody + "\\s+(.+)$");
const markerAhead = String.raw`(?:\([1-9A-Ha-hP-Sp-s]\)|[1-9A-Ha-hP-Sp-s][.)])\s+`;
const heading = /^(?:(?:List|Column)\s*[-–]?\s*(?:II|I|2|1)(?=$|[\s:—–(-]).*|(?:Groups|Functions|Features|Descriptions|Choices|Terms|Definitions)\s*:.*)$/i;

function family(label: string) {
  if (/\d/.test(label)) return "number";
  return /^[P-Sp-s]$/.test(label) ? "later-letter" : "letter";
}

/** Only reflow explicit matching stems. Unexpected source layouts keep their original text. */
export function splitMatchingStem(text: string): MatchingStem | null {
  const raw = normalizeLineBreaks(text).trim();
  if (!/^match\b/i.test(raw)) return null;

  const cooked = raw
    .replace(/\s+(?=(?:List|Column)\s*[-–]?\s*(?:II|I|2|1)\s*:)/gi, "\n")
    .replace(/(?<=\.)\s+(?=(?:Select|Choose) the correct (?:code|matching|sequence|answer)\b)/gi, "\n")
    .replace(new RegExp(";\\s*(?="+markerAhead+")","g"), "\n")
    .replace(/\s+[—–]\s+(?=[a-hP-Sp-s][.)]\s+)/g, "\n")
    .split(/\n/).map(line => line.trim()).filter(Boolean)
    .flatMap(line => {
      if (!heading.test(line)) return [line];
      const inline = new RegExp("^(.+?:)\\s+("+markerAhead+".+)$").exec(line);
      return inline ? [inline[1], inline[2]] : [line];
    });
  const columns: [MatchingList, MatchingList] = [{ heading: "", entries: [] }, { heading: "", entries: [] }];
  let col = 0;
  let sawEntry = false;
  let tail = false;
  const lead: string[] = [];
  const closing: string[] = [];
  for (const line of cooked) {
    const entry = marker.exec(line);
    if (tail) {
      if (entry || heading.test(line)) return null;
      closing.push(line);
    } else if (heading.test(line) && !entry && (sawEntry || !lead.length || !/^match\b/i.test(line))) {
      if (columns[0].entries.length && !columns[1].entries.length) col = 1;
      if (columns[col].heading) return null;
      columns[col].heading = line.replace(/:\s*$/, "");
    } else if (entry) {
      const [,parenthesized,plain,text] = entry;
      const label = parenthesized ?? plain;
      const first = columns[0].entries[0]?.label;
      if (col === 0 && first && family(first) !== family(label)) col = 1;
      const entries = columns[col].entries;
      if (entries.some(existing=>existing.label.toLowerCase()===label.toLowerCase())) return null;
      entries.push({ label, text });
      sawEntry = true;
    } else if (!sawEntry) {
      lead.push(line);
    } else if (/^(select|choose|which|what|identify)\b/i.test(line)) {
      tail = true;
      closing.push(line);
    } else {
      return null;
    }
  }
  if (!lead.length || columns.some(c=>c.entries.length<2 || c.entries.length>8)) return null;
  return { lead: lead.join("\n"), columns, closing: closing.join("\n") };
}

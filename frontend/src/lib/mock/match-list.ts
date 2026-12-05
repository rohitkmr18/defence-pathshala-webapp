export type MatchList = { title: string; items: { label: string; text: string }[] };
export type MatchStem = { intro: string; left: MatchList; right: MatchList };

const LIST_LINE = /^(List-(?:I|II))\s*(?:\(([^)]*)\))?\s*:\s*(.+)$/;

function items(body: string, labels: RegExp): MatchList["items"] | null {
  // Split only where a new "A." / "1." label starts, so ';' inside an item text is kept.
  const parts = body.split(/;\s*(?=[A-D1-6]\.\s)/).map((p) => p.trim()).filter(Boolean);
  const out = parts.map((p) => {
    const m = /^([A-D1-6])\.\s+([\s\S]+)$/.exec(p);
    return m && labels.test(m[1]) ? { label: m[1], text: m[2].trim() } : null;
  });
  return out.length >= 2 && out.every((x) => x !== null) ? (out as MatchList["items"]) : null;
}

/** Parses a "Match List-I with List-II" stem into two lists so they can sit side by side.
 *  Returns null for any stem that does not have exactly that shape, which then renders as plain text. */
export function parseMatchStem(text: string): MatchStem | null {
  const lines = text.split("\n");
  const at = lines.findIndex((l) => LIST_LINE.test(l.trim()));
  if (at < 1 || lines.length < at + 2) return null;
  const one = LIST_LINE.exec(lines[at].trim());
  const two = LIST_LINE.exec(lines[at + 1].trim());
  if (!one || !two || one[1] !== "List-I" || two[1] !== "List-II" || lines.slice(at + 2).some((l) => l.trim())) return null;
  const left = items(one[3], /^[A-D]$/);
  const right = items(two[3], /^[1-6]$/);
  if (!left || !right) return null;
  const head = (m: RegExpExecArray) => (m[2] ? `${m[1]} (${m[2]})` : m[1]);
  return { intro: lines.slice(0, at).join("\n").trim(), left: { title: head(one), items: left }, right: { title: head(two), items: right } };
}

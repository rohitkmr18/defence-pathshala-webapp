// Geometry-only SVG used as an isolated image, never injected into HTML.
const elements = new Set(["svg","g","circle","line","polygon","polyline","rect","text"]);
const attributes = new Set(["aria-label","cx","cy","fill","font-family","font-size","height","points","r",
  "role","stroke","stroke-dasharray","stroke-linecap","stroke-linejoin","stroke-width","text-anchor",
  "transform","viewBox","width","x","x1","x2","xmlns","y","y1","y2"]);
export function sectionalDiagram(raw: unknown): string | null {
  if (typeof raw !== "string" || raw.length < 20 || raw.length > 12000 ||
      /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(raw)) return null;
  const svg = raw.trim();
  const stack: string[] = [];
  let root = false;
  let offset = 0;
  for (const match of svg.matchAll(/<[^<>]*>/g)) {
    const i = match.index ?? 0;
    const plain = svg.slice(offset,i);
    if (plain.includes("<") || (plain.trim() && stack.at(-1) !== "text")) return null;
    offset = i + match[0].length;
    const end = /^<\/([a-z]+)\s*>$/.exec(match[0]);
    if (end) { if (stack.pop() !== end[1]) return null; continue; }
    const tag = /^<([a-z]+)([\s\S]*?)(\/?)>$/.exec(match[0]);
    if (!tag || !elements.has(tag[1])) return null;
    const [,name,rest,selfClose] = tag;
    if (!stack.length) {
      if (root || name !== "svg" || selfClose) return null;
      root = true;
    } else if (name === "svg" || stack.at(-1) === "text") return null;
    let work = rest;
    const seen = new Set<string>();
    while (work.trim()) {
      const a = /^\s+([A-Za-z][A-Za-z-0-9]*)\s*=\s*(?:"([^"<>]*)"|'([^'<>]*)')/.exec(work);
      if (!a || !attributes.has(a[1]) || seen.has(a[1])) return null;
      const value = a[2] ?? a[3];
      if (a[1] === "xmlns") {
        if (name !== "svg" || value !== "http://www.w3.org/2000/svg") return null;
      } else if (/[&:]/.test(value) || /url\s*\(/i.test(value)) return null;
      seen.add(a[1]); work = work.slice(a[0].length);
    }
    if (name === "svg" && !seen.has("xmlns")) return null;
    if (!selfClose) stack.push(name);
  }
  return root && !stack.length && !svg.slice(offset).trim() ? svg : null;
}

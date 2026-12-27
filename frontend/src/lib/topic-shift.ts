/** A topic that used to be rare in one exam and now comes in every paper, counted paper by paper. */
export interface TopicShift {
  /** Questions on the topic in each paper, oldest first. */
  papers: number[];
  /** The latest papers in a row that carry the block. */
  recent: { papers: number; total: number; fewest: number; since: number };
  before: { papers: number; total: number; from: number; to: number };
}

/** Fewer than this many questions in a paper is a stray question, not a block. */
const BLOCK = 3;

/**
 * Computer questions in CDS General Knowledge. Returns null unless the claim holds in the bank as it stands today:
 * at least three latest papers in a row carry a block, and the eight or more papers before them average under one question.
 */
export function computerShift(rows: { exam: string; year: number; cycle?: string | null; topic: string | null }[]): TopicShift | null {
  const counts = new Map<string, { year: number; cycle: string; n: number }>();
  for (const r of rows) {
    if (r.exam !== "CDS" || !r.cycle) continue;
    const paper = counts.get(`${r.year} ${r.cycle}`) ?? { year: r.year, cycle: r.cycle, n: 0 };
    if (r.topic === "ICT & Computing") paper.n += 1;
    counts.set(`${r.year} ${r.cycle}`, paper);
  }
  const papers = [...counts.values()].sort((a, b) => a.year - b.year || a.cycle.localeCompare(b.cycle));
  let cut = papers.length;
  while (cut > 0 && papers[cut - 1].n >= BLOCK) cut -= 1;
  const old = papers.slice(0, cut), recent = papers.slice(cut);
  const sum = (list: { n: number }[]) => list.reduce((a, p) => a + p.n, 0);
  if (recent.length < 3 || old.length < 8 || sum(old) >= old.length) return null;
  return {
    papers: papers.map((p) => p.n),
    recent: { papers: recent.length, total: sum(recent), fewest: Math.min(...recent.map((p) => p.n)), since: recent[0].year },
    before: { papers: old.length, total: sum(old), from: old[0].year, to: old[old.length - 1].year },
  };
}

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const inWords = (n: number) => WORDS[n] ?? String(n);

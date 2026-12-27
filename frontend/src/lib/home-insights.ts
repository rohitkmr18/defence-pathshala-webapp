import { unstable_cache } from "next/cache";
import { getCachedQuestionsMeta, getCdsPaperAvailability, getTotalPyqCount } from "@/lib/seo-data";
import { computerShift, type TopicShift } from "@/lib/topic-shift";
import { loadAfcatPublicMocks, loadCapfPublicMocks, loadCdsPublicMocks } from "@/lib/public-mock-inventory";

/**
 * Live, computed facts for the landing page. Every number here comes from the question bank or
 * the published-mock tables; nothing is hand-typed. Any section whose data fails to load is
 * hidden rather than filled with a guess.
 */

export interface HomeProof {
  totalPyqs: number;
  firstYear: number;
  lastYear: number;
  topics: number;
  dpMocks: number | null;
}

export interface HeatmapData {
  exam: string;
  label: string;
  years: number[];
  subjects: { subject: string; counts: number[]; total: number }[];
  max: number;
  totalQuestions: number;
  /** Share of all questions taken by the 10 most-asked topics (percent). */
  top10Share: number;
  topicCount: number;
  /** Topics asked in every year of the archive. */
  everyYearTopics: number;
  /** Topics asked in at least half of the years. */
  recurringTopics: number;
  topTopics: { topic: string; subject: string; count: number; years: number }[];
}

export interface HomeInsights {
  proof: HomeProof | null;
  heatmaps: HeatmapData[];
  shift: TopicShift | null;
}

const MIN_TOTAL_PYQS = 500;
const MIN_EXAM_QUESTIONS = 200;
const MIN_YEARS = 3;

const EXAMS: { db: string; slug: string; label: string }[] = [
  { db: "CDS", slug: "cds", label: "CDS GK" },
  { db: "CAPF-AC", slug: "capf", label: "CAPF AC Paper I" },
  { db: "NDA", slug: "nda", label: "NDA" },
];

const countMocks = unstable_cache(
  async (): Promise<number | null> => {
    const lists = await Promise.all([loadCdsPublicMocks(), loadCapfPublicMocks(), loadAfcatPublicMocks()]);
    if (lists.every((list) => list === null)) return null;
    return lists.reduce((sum, list) => sum + (list?.length ?? 0), 0);
  },
  ["home-dp-mock-count-v1"],
  { revalidate: 3600 },
);

export function buildHeatmap(rows: { exam: string; year: number; subject: string; topic: string | null }[], exam: { db: string; slug: string; label: string }): HeatmapData | null {
  const examRows = rows.filter((r) => r.exam === exam.db);
  if (examRows.length === 0) return null;
  const years = Array.from(new Set(examRows.map((r) => r.year))).sort((a, b) => a - b);
  const bySubject = new Map<string, number[]>();
  const topicYears = new Map<string, { subject: string; count: number; years: Set<number> }>();
  for (const r of examRows) {
    const counts = bySubject.get(r.subject) ?? years.map(() => 0);
    counts[years.indexOf(r.year)] += 1;
    bySubject.set(r.subject, counts);
    if (r.topic) {
      const key = `${r.subject}::${r.topic}`;
      const t = topicYears.get(key) ?? { subject: r.subject, count: 0, years: new Set<number>() };
      t.count += 1;
      t.years.add(r.year);
      topicYears.set(key, t);
    }
  }
  const subjects = Array.from(bySubject.entries())
    .map(([subject, counts]) => ({ subject, counts, total: counts.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);
  const topics = Array.from(topicYears.entries())
    .map(([key, t]) => ({ topic: key.split("::")[1], subject: t.subject, count: t.count, years: t.years.size }))
    .sort((a, b) => b.count - a.count);
  const top10 = topics.slice(0, 10).reduce((a, t) => a + t.count, 0);
  return {
    exam: exam.slug,
    label: exam.label,
    years,
    subjects,
    max: Math.max(...subjects.flatMap((s) => s.counts)),
    totalQuestions: examRows.length,
    top10Share: Math.round((top10 / examRows.length) * 100),
    topicCount: topics.length,
    everyYearTopics: topics.filter((t) => t.years === years.length).length,
    recurringTopics: topics.filter((t) => t.years >= Math.ceil(years.length / 2)).length,
    topTopics: topics.slice(0, 5),
  };
}

export async function getHomeInsights(): Promise<HomeInsights> {
  const [rows, cdsPapers, dpMocks, bankTotal] = await Promise.all([
    getCachedQuestionsMeta().catch(() => null),
    getCdsPaperAvailability().catch(() => null),
    countMocks().catch(() => null),
    getTotalPyqCount().catch(() => null),
  ]);
  if (!rows || rows.length === 0) return { proof: null, heatmaps: [], shift: null };

  const years = rows.map((r) => r.year);
  const topics = new Set(rows.filter((r) => r.topic).map((r) => `${r.exam}::${r.subject}::${r.topic}`));
  const proof: HomeProof = {
    // Whole eligible bank (every exam and paper); falls back to the mapped-paper sum if the count fails.
    totalPyqs: Math.max(bankTotal ?? 0, rows.length + (cdsPapers ? cdsPapers.english + cdsPapers.maths : 0)),
    firstYear: Math.min(...years),
    lastYear: Math.max(...years),
    topics: topics.size,
    dpMocks,
  };
  // Guards: only show pattern claims backed by a meaningful archive, never a thin or partial read.
  const heatmaps = EXAMS.map((exam) => buildHeatmap(rows, exam))
    .filter((h): h is HeatmapData => h !== null && h.years.length >= MIN_YEARS && h.totalQuestions >= MIN_EXAM_QUESTIONS);
  return { proof: proof.totalPyqs >= MIN_TOTAL_PYQS ? proof : null, heatmaps, shift: computerShift(rows) };
}

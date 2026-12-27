import { unstable_cache } from "next/cache";
import { getCachedQuestionsMeta, getCdsPaperAvailability, getTotalPyqCount } from "@/lib/seo-data";
import { computerShift, type TopicShift } from "@/lib/topic-shift";
import { buildHeatmap, type HeatmapData } from "@/lib/topic-heatmap";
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

export type { HeatmapData };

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

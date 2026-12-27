export interface HeatmapData {
  exam: string;
  label: string;
  years: number[];
  subjects: { subject: string; counts: number[]; total: number }[];
  /** The count that takes the full shade: the largest, unless one subject towers over the rest. */
  scale: number;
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

/**
 * The bank files NDA under 21 fine subjects (Algebra, Trigonometry, Vocabulary...). The table shows them
 * the way the exam does, as Mathematics and English, so eight rows cover the paper. Topics keep their own subject.
 */
const NDA_ENGLISH = new Set(["Vocabulary", "Grammar and Usage", "Sentence Organisation", "Reading Comprehension"]);
function tableSubject(r: { exam: string; subject: string; paperTab?: string | null }) {
  if (r.exam !== "NDA") return r.subject;
  if (r.paperTab === "nda-maths") return "Mathematics";
  return NDA_ENGLISH.has(r.subject) ? "English" : r.subject;
}

export function buildHeatmap(rows: { exam: string; year: number; subject: string; topic: string | null; paperTab?: string | null }[], exam: { db: string; slug: string; label: string }): HeatmapData | null {
  const examRows = rows.filter((r) => r.exam === exam.db);
  if (examRows.length === 0) return null;
  const years = Array.from(new Set(examRows.map((r) => r.year))).sort((a, b) => a - b);
  const bySubject = new Map<string, number[]>();
  const topicYears = new Map<string, { subject: string; count: number; years: Set<number> }>();
  for (const r of examRows) {
    const shown = tableSubject(r);
    const counts = bySubject.get(shown) ?? years.map(() => 0);
    counts[years.indexOf(r.year)] += 1;
    bySubject.set(shown, counts);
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
  const [peak = 0, next = 0] = subjects.map((s) => Math.max(...s.counts)).sort((a, b) => b - a);
  return {
    exam: exam.slug,
    label: exam.label,
    years,
    subjects,
    scale: next && peak > next * 2 ? next : peak,
    max: peak,
    totalQuestions: examRows.length,
    top10Share: Math.round((top10 / examRows.length) * 100),
    topicCount: topics.length,
    everyYearTopics: topics.filter((t) => t.years === years.length).length,
    recurringTopics: topics.filter((t) => t.years >= Math.ceil(years.length / 2)).length,
    topTopics: topics.slice(0, 5),
  };
}

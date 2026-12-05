import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { paperTabDbValues, parseSeparatePaperTab } from "@/lib/exam-registry";

/**
 * Decode overview for one paper tab: a year × subject heatmap and a recurring-topics table per exam,
 * computed from the live, content-eligible question bank. Every number is a count of real PYQs.
 */

export interface DecodeTopic {
  topic: string;
  subject: string;
  questions: number;
  /** Distinct years the topic was asked in. */
  yearsAsked: number;
  /** The years themselves, ascending, so several exams can be merged. */
  years: number[];
  lastYear: number;
}

export interface DecodeExam {
  exam: string;
  years: number[];
  subjects: { subject: string; counts: number[]; total: number }[];
  max: number;
  totalQuestions: number;
  topicCount: number;
  everyYearTopics: number;
  topics: DecodeTopic[];
}

interface Row { exam: string; year: number; subject: string; topic: string | null }

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://afhwegrxnvgsqbqadvwr.supabase.co";

export function buildDecodeExam(rows: Row[], exam: string): DecodeExam | null {
  const examRows = rows.filter((r) => r.exam === exam);
  if (!examRows.length) return null;
  const years = [...new Set(examRows.map((r) => r.year))].sort((a, b) => a - b);
  const bySubject = new Map<string, number[]>();
  const topics = new Map<string, { subject: string; topic: string; questions: number; years: Set<number> }>();
  for (const r of examRows) {
    const counts = bySubject.get(r.subject) ?? years.map(() => 0);
    counts[years.indexOf(r.year)] += 1;
    bySubject.set(r.subject, counts);
    if (!r.topic) continue;
    const key = `${r.subject}::${r.topic}`;
    const t = topics.get(key) ?? { subject: r.subject, topic: r.topic, questions: 0, years: new Set<number>() };
    t.questions += 1;
    t.years.add(r.year);
    topics.set(key, t);
  }
  const subjects = [...bySubject.entries()]
    .map(([subject, counts]) => ({ subject, counts, total: counts.reduce((a, b) => a + b, 0) }))
    .sort((a, b) => b.total - a.total);
  const topicRows = [...topics.values()]
    .map((t) => ({ topic: t.topic, subject: t.subject, questions: t.questions, yearsAsked: t.years.size, years: [...t.years].sort((a, b) => a - b), lastYear: Math.max(...t.years) }))
    .sort((a, b) => b.questions - a.questions || b.yearsAsked - a.yearsAsked);
  return {
    exam,
    years,
    subjects,
    max: Math.max(1, ...subjects.flatMap((s) => s.counts)),
    totalQuestions: examRows.length,
    topicCount: topicRows.length,
    everyYearTopics: topicRows.filter((t) => t.yearsAsked === years.length).length,
    topics: topicRows,
  };
}

const loadRows = unstable_cache(
  async (paper: string | null): Promise<Row[]> => {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!key) throw new Error("Decode insights unavailable");
    const client = createClient(supabaseUrl, key);
    const rows: Row[] = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await client
        .from("v_dp_question_intelligence_v2")
        .select("id,exam,year,subject,topic")
        .eq("content_eligible", true).in("paper", paperTabDbValues(paper))
        .order("id", { ascending: true })
        .range(from, from + 999);
      if (error) throw new Error("Decode insights query failed");
      for (const r of data ?? []) {
        // Plain subject/topic: the same columns Drill filters on, so every "Drill" link matches these counts.
        const subject = String(r.subject || "").trim();
        if (!r.exam || !r.year || !subject) continue;
        const topic = String(r.topic || "").trim() || null;
        rows.push({ exam: String(r.exam).trim(), year: Number(r.year), subject, topic });
      }
      if (!data || data.length < 1000) break;
    }
    return rows;
  },
  ["decode-insights-rows-v1"],
  { revalidate: 3600 },
);

/** Per-exam overview for the paper tab; exams with fewer than 2 years are left out (no pattern to show). */
export async function getDecodeInsights(paper?: string | null): Promise<DecodeExam[]> {
  const tab = parseSeparatePaperTab(paper ?? null);
  try {
    const rows = await loadRows(tab);
    const exams = [...new Set(rows.map((r) => r.exam))];
    return exams
      .map((exam) => buildDecodeExam(rows, exam))
      .filter((e): e is DecodeExam => Boolean(e && e.years.length >= 2))
      .sort((a, b) => b.totalQuestions - a.totalQuestions);
  } catch {
    return [];
  }
}

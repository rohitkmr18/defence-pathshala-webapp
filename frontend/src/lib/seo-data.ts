import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { liveDbPaperValues, paperTabDbValues } from "@/lib/exam-registry";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://afhwegrxnvgsqbqadvwr.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// ─── Canonical Exam Slugs ─────────────────────────────────────────────────────

export const EXAM_SLUG_TO_DB: Record<string, string> = {
  cds: "CDS",
  capf: "CAPF-AC",
  nda: "NDA",
};

export const EXAM_DB_TO_SLUG: Record<string, string> = {
  CDS: "cds",
  "CAPF-AC": "capf",
  "CAPF AC": "capf",
  CAPF: "capf",
  NDA: "nda",
};

export const EXAM_NAMES: Record<string, { label: string; fullTitle: string; description: string }> = {
  CDS: {
    label: "CDS",
    fullTitle: "Combined Defence Services (CDS)",
    description:
      "UPSC Combined Defence Services Examination for recruitment into the Indian Military Academy, Officers Training Academy, Indian Naval Academy, and Indian Air Force Academy.",
  },
  "CAPF-AC": {
    label: "CAPF",
    fullTitle: "Central Armed Police Forces (Assistant Commandants)",
    description:
      "UPSC Central Armed Police Forces (AC) Examination for recruitment of Assistant Commandants into BSF, CRPF, CISF, ITBP, and SSB.",
  },
  NDA: {
    label: "NDA",
    fullTitle: "National Defence Academy and Naval Academy (NDA & NA)",
    description:
      "UPSC National Defence Academy and Naval Academy Examination for admission to the Army, Navy and Air Force wings of NDA and the Indian Naval Academy (10+2 Cadet Entry).",
  },
};

/** Short public label for an exam slug, e.g. "CAPF AC". */
export function examPublicLabel(slug: string): string {
  return slug === "capf" ? "CAPF AC" : slug === "nda" ? "NDA" : "CDS";
}

// NDA has no GS paper: its public archive is its two papers (Maths and GAT), each a separate tab.
export const NDA_SEO_TABS = ["nda-maths", "nda-gat"] as const;
export type NdaSeoTab = (typeof NDA_SEO_TABS)[number];

/** `questions.paper` values that make up an exam's public SEO archive. */
export function seoPaperValues(examDb: string): string[] {
  if (examDb === "NDA") return NDA_SEO_TABS.flatMap((tab) => paperTabDbValues(tab));
  return paperTabDbValues(null);
}

function ndaTabForPaper(paper: string | null | undefined): NdaSeoTab | null {
  if (!paper) return null;
  return NDA_SEO_TABS.find((tab) => paperTabDbValues(tab).includes(paper)) ?? null;
}

export function slugToExam(slug: string): string | null {
  const cleaned = slug.toLowerCase().trim();
  return Object.hasOwn(EXAM_SLUG_TO_DB, cleaned) ? EXAM_SLUG_TO_DB[cleaned] : null;
}

export function examToSlug(exam: string): string {
  const upper = exam.toUpperCase().trim();
  return EXAM_DB_TO_SLUG[upper] || exam.toLowerCase();
}

// ─── Subject Slugs ────────────────────────────────────────────────────────────

export function subjectToSlug(subject: string): string {
  return subject
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function slugToSubject(slug: string, availableSubjects: string[]): string | null {
  const target = slug.toLowerCase().trim();
  return availableSubjects.find((s) => subjectToSlug(s) === target) || null;
}

export const MIN_INDEXABLE_TOPIC_QUESTIONS = 10;

export function topicToSlug(topic: string): string {
  return subjectToSlug(topic);
}

export function slugToTopic(slug: string, availableTopics: string[]): string | null {
  const target = slug.toLowerCase().trim();
  return availableTopics.find((topic) => topicToSlug(topic) === target) || null;
}

// ─── Cached Raw Metadata Access ───────────────────────────────────────────────

export interface QuestionMetaRow {
  exam: string;
  year: number;
  /** The sitting, "I" or "II". Null where the archive has one paper a year. */
  cycle?: string | null;
  subject: string;
  topic: string | null;
  /** Practice tab for separate-tab archives (NDA: nda-maths / nda-gat); null for GS archives. */
  paperTab?: string | null;
}

/**
 * Fetches all question rows (exam, year, subject) server-side using service-role access.
 * Cached via Next.js unstable_cache for high performance without repeated full table scans.
 */
export const getCachedQuestionsMeta = unstable_cache(
  async (): Promise<QuestionMetaRow[]> => {
    const key = serviceRoleKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!key) {
      console.error("[SEO] No Supabase key available for server-side queries.");
      throw new Error("SEO inventory unavailable");
    }

    const client = createClient(supabaseUrl, key);
    const rows: QuestionMetaRow[] = [];
    const pageSize = 1000;
    let start = 0;

    // Pass 1: GS archives (CDS GK, CAPF Paper I). Pass 2: NDA's two papers, which GS excludes.
    for (const pass of [{ exam: null }, { exam: "NDA" }] as { exam: string | null }[]) {
      if (seoPaperValues(pass.exam ?? "").length === 0) continue;
      start = 0;
      while (true) {
        let query = client
          .from("v_dp_question_intelligence_v2")
          .select("exam,year,cycle,subject,topic,paper").eq("content_eligible", true).in("paper", pass.exam === "NDA" ? NDA_SEO_TABS.flatMap((tab) => paperTabDbValues(tab)) : paperTabDbValues(null));
        if (pass.exam) query = query.eq("exam", pass.exam);
        const { data, error } = await query
          .order("id", { ascending: true }).range(start, start + pageSize - 1);

        if (error) {
          throw new Error("SEO inventory query failed");
        }
        if (!data || data.length === 0) break;

        for (const row of data) {
          if (row.exam && row.year && row.subject) {
            const exam = String(row.exam).trim();
            // GS pass must not pick up NDA rows (its papers are separate tabs).
            if (!pass.exam && exam === "NDA") continue;
            rows.push({
              exam,
              year: Number(row.year),
              cycle: row.cycle ? String(row.cycle).trim() : null,
              subject: String(row.subject).trim(),
              topic: row.topic ? String(row.topic).trim() : null,
              paperTab: pass.exam === "NDA" ? ndaTabForPaper(row.paper ? String(row.paper) : null) : null,
            });
          }
        }

        if (data.length < pageSize) break;
        start += pageSize;
      }
    }

    return rows;
  },
  ["seo-questions-metadata-v3"],
  { revalidate: 3600 }
);

// CDS English and Elementary Mathematics live in separate paper partitions.
// Do not infer their availability from the GS-only SEO archive.
/** Exact number of published PYQs across every live exam paper. */
export const getTotalPyqCount = unstable_cache(
  async (): Promise<number> => {
    const key = serviceRoleKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!key) throw new Error("PYQ count unavailable");
    const { count, error } = await createClient(supabaseUrl, key)
      .from("v_dp_question_intelligence_v2")
      .select("id", { count: "exact", head: true })
      .eq("content_eligible", true).in("paper", liveDbPaperValues());
    if (error || count === null) throw new Error("PYQ count query failed");
    return count;
  },
  ["seo-total-pyq-count-v1"],
  { revalidate: 3600 }
);

export const getCdsPaperAvailability = unstable_cache(
  async (): Promise<{ english: number; maths: number }> => {
    const key = serviceRoleKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!key) throw new Error("CDS paper inventory unavailable");
    const client = createClient(supabaseUrl, key);
    const countFor = async (tab: "english" | "maths"): Promise<number> => {
      const values = paperTabDbValues(tab);
      if (!values.length) return 0;
      const { count, error } = await client
        .from("v_dp_question_intelligence_v2")
        .select("id", { count: "exact", head: true })
        .eq("exam", "CDS")
        .eq("content_eligible", true).in("paper", paperTabDbValues(tab));
      if (error || count === null) throw new Error("CDS paper inventory query failed");
      return count;
    };
    const [english, maths] = await Promise.all([countFor("english"), countFor("maths")]);
    return { english, maths };
  },
  ["seo-cds-paper-availability-v1"],
  { revalidate: 3600 }
);

export interface NdaPaperStat {
  tab: NdaSeoTab;
  count: number;
  subjects: SubjectStat[];
  years: YearStat[];
}

/** NDA question counts per paper (Maths, GAT) with their subjects, from the SEO inventory. */
export async function getNdaPaperAvailability(): Promise<NdaPaperStat[]> {
  const rows = (await getCachedQuestionsMeta()).filter((r) => r.exam === "NDA");
  return NDA_SEO_TABS.map((tab) => {
    const tabRows = rows.filter((r) => r.paperTab === tab);
    const subjectMap = new Map<string, number>();
    const yearMap = new Map<number, number>();
    for (const r of tabRows) {
      subjectMap.set(r.subject, (subjectMap.get(r.subject) || 0) + 1);
      yearMap.set(r.year, (yearMap.get(r.year) || 0) + 1);
    }
    return {
      tab,
      count: tabRows.length,
      subjects: Array.from(subjectMap.entries())
        .map(([subject, count]) => ({ subject, slug: subjectToSlug(subject), count }))
        .sort((a, b) => b.count - a.count),
      years: Array.from(yearMap.entries())
        .map(([year, count]) => ({ year, count }))
        .sort((a, b) => b.year - a.year),
    };
  });
}

/**
 * Practice `paper` query value for an exam subject. Empty for GS archives (the practice page
 * defaults to GS); the NDA paper tab for NDA subjects so practice opens on the right paper.
 */
export async function practicePaperParam(examDb: string, subject?: string | null): Promise<string> {
  if (examDb !== "NDA") return "";
  if (!subject) return "&paper=nda-maths";
  const rows = await getCachedQuestionsMeta();
  const hit = rows.find((r) => r.exam === "NDA" && r.subject.toLowerCase() === subject.toLowerCase() && r.paperTab);
  return `&paper=${hit?.paperTab ?? "nda-maths"}`;
}

// ─── Public SEO Data-Access API ───────────────────────────────────────────────

export interface SubjectStat {
  subject: string;
  slug: string;
  count: number;
}

export interface YearStat {
  year: number;
  count: number;
}

export interface ExamCoverage {
  exam: string;
  slug: string;
  label: string;
  fullTitle: string;
  description: string;
  totalQuestions: number;
  years: YearStat[];
  subjects: SubjectStat[];
}

export interface YearCoverage {
  exam: string;
  examSlug: string;
  year: number;
  totalQuestions: number;
  subjects: SubjectStat[];
  allYearsForExam: number[];
}

export interface SubjectCoverage {
  exam: string;
  examSlug: string;
  year: number;
  subject: string;
  subjectSlug: string;
  questionCount: number;
  otherYearsForSubject: YearStat[];
  otherSubjectsForYear: SubjectStat[];
}

/**
 * Returns overall coverage statistics for an exam. Returns null if exam not found or has 0 questions.
 */
export async function getExamCoverage(examDb: string): Promise<ExamCoverage | null> {
  const rows = await getCachedQuestionsMeta();
  const examRows = rows.filter((r) => r.exam === examDb);

  if (examRows.length === 0) return null;

  const yearMap = new Map<number, number>();
  const subjectMap = new Map<string, number>();

  for (const r of examRows) {
    yearMap.set(r.year, (yearMap.get(r.year) || 0) + 1);
    subjectMap.set(r.subject, (subjectMap.get(r.subject) || 0) + 1);
  }

  const years: YearStat[] = Array.from(yearMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);

  const subjects: SubjectStat[] = Array.from(subjectMap.entries())
    .map(([subject, count]) => ({
      subject,
      slug: subjectToSlug(subject),
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const info = EXAM_NAMES[examDb] || {
    label: examDb,
    fullTitle: examDb,
    description: `Official UPSC ${examDb} previous year questions and pattern intelligence.`,
  };

  return {
    exam: examDb,
    slug: examToSlug(examDb),
    label: info.label,
    fullTitle: info.fullTitle,
    description: info.description,
    totalQuestions: examRows.length,
    years,
    subjects,
  };
}

/**
 * Returns the list of years for an exam with question counts.
 */
export async function getExamYears(examDb: string): Promise<YearStat[]> {
  const coverage = await getExamCoverage(examDb);
  return coverage ? coverage.years : [];
}

/**
 * Returns coverage for a specific exam and year. Returns null if no questions exist.
 */
export async function getYearCoverage(examDb: string, year: number): Promise<YearCoverage | null> {
  const rows = await getCachedQuestionsMeta();
  const examRows = rows.filter((r) => r.exam === examDb);
  const yearRows = examRows.filter((r) => r.year === year);

  if (yearRows.length === 0) return null;

  const subjectMap = new Map<string, number>();
  for (const r of yearRows) {
    subjectMap.set(r.subject, (subjectMap.get(r.subject) || 0) + 1);
  }

  const subjects: SubjectStat[] = Array.from(subjectMap.entries())
    .map(([subject, count]) => ({
      subject,
      slug: subjectToSlug(subject),
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const allYears = Array.from(new Set(examRows.map((r) => r.year))).sort((a, b) => b - a);

  return {
    exam: examDb,
    examSlug: examToSlug(examDb),
    year,
    totalQuestions: yearRows.length,
    subjects,
    allYearsForExam: allYears,
  };
}

/**
 * Returns coverage for an exact exam, year, and subject. Returns null if 0 questions.
 */
export async function getSubjectCoverage(
  examDb: string,
  year: number,
  subjectName: string
): Promise<SubjectCoverage | null> {
  const rows = await getCachedQuestionsMeta();
  const examRows = rows.filter((r) => r.exam === examDb);
  const matchingRows = examRows.filter(
    (r) => r.year === year && r.subject.toLowerCase() === subjectName.toLowerCase()
  );

  if (matchingRows.length === 0) return null;

  // Other years for this same subject in this exam
  const otherYearsMap = new Map<number, number>();
  for (const r of examRows) {
    if (r.subject.toLowerCase() === subjectName.toLowerCase()) {
      otherYearsMap.set(r.year, (otherYearsMap.get(r.year) || 0) + 1);
    }
  }

  const otherYearsForSubject: YearStat[] = Array.from(otherYearsMap.entries())
    .map(([y, count]) => ({ year: y, count }))
    .sort((a, b) => b.year - a.year);

  // Other subjects in this year
  const otherSubjectsMap = new Map<string, number>();
  for (const r of examRows) {
    if (r.year === year) {
      otherSubjectsMap.set(r.subject, (otherSubjectsMap.get(r.subject) || 0) + 1);
    }
  }

  const otherSubjectsForYear: SubjectStat[] = Array.from(otherSubjectsMap.entries())
    .map(([s, count]) => ({
      subject: s,
      slug: subjectToSlug(s),
      count,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    exam: examDb,
    examSlug: examToSlug(examDb),
    year,
    subject: subjectName,
    subjectSlug: subjectToSlug(subjectName),
    questionCount: matchingRows.length,
    otherYearsForSubject,
    otherSubjectsForYear,
  };
}

/**
 * Returns years and question counts for a subject across all years of an exam.
 */
export async function getSubjectCoverageForExam(
  examDb: string,
  subjectName: string
): Promise<YearStat[]> {
  const rows = await getCachedQuestionsMeta();
  const yearMap = new Map<number, number>();

  for (const r of rows) {
    if (r.exam === examDb && r.subject.toLowerCase() === subjectName.toLowerCase()) {
      yearMap.set(r.year, (yearMap.get(r.year) || 0) + 1);
    }
  }

  return Array.from(yearMap.entries())
    .map(([year, count]) => ({ year, count }))
    .sort((a, b) => b.year - a.year);
}

// ─── Subject-Intent Archive Access ───────────────────────────────────────────

export interface PublicQuestion {
  id: string;
  questionId: string;
  exam: string;
  year: number;
  cycle: string | null;
  paper: string | null;
  qNum: number | null;
  subject: string;
  topic: string | null;
  subtopic: string | null;
  theme: string | null;
  question: string;
  optA: string | null;
  optB: string | null;
  optC: string | null;
  optD: string | null;
  finalOpt: string | null;
  explanation: string | null;
  source: string | null;
  verifiedStatus: string | null;
  difficultyScore: number | null;
  difficultyCategory: string | null;
}

export interface TopicStat {
  topic: string;
  count: number;
}

export interface TopicArchive {
  exam: string;
  examSlug: string;
  subject: string;
  subjectSlug: string;
  topic: string;
  topicSlug: string;
  totalQuestions: number;
  years: YearStat[];
  questions: PublicQuestion[];
}

export interface SubjectArchive {
  exam: string;
  examSlug: string;
  subject: string;
  subjectSlug: string;
  totalQuestions: number;
  years: YearStat[];
  topics: TopicStat[];
  questions: PublicQuestion[];
}

interface RawQuestionRow {
  id: string;
  question_id: string | null;
  exam: string;
  year: number;
  cycle: string | null;
  paper: string | null;
  q_num: number | null;
  subject: string;
  topic: string | null;
  subtopic: string | null;
  theme: string | null;
  question: string;
  opt_a: string | null;
  opt_b: string | null;
  opt_c: string | null;
  opt_d: string | null;
  final_opt: string | null;
  explanation: string | null;
  source: string | null;
  verified_status: string | null;
  difficulty_score: number | null;
  difficulty_category: string | null;
}

export async function getSubjectArchive(
  examDb: string,
  subjectName: string
): Promise<SubjectArchive | null> {
  const fetchArchive = unstable_cache(
    async (exam: string, subj: string): Promise<SubjectArchive | null> => {
      const key = serviceRoleKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!key) {
        throw new Error("SEO archive unavailable");
      }

      const client = createClient(supabaseUrl, key);
      const pageSize = 1000;
      let start = 0;
      const allRows: RawQuestionRow[] = [];

      while (true) {
        const { data, error } = await client
          .from("v_dp_question_intelligence_v2")
          .select(
            "id,question_id,exam,year,cycle,paper,q_num,subject,topic,subtopic,theme,question,opt_a,opt_b,opt_c,opt_d,final_opt,explanation,source,verified_status,difficulty_score,difficulty_category"
          ).eq("content_eligible", true).in("paper", exam === "NDA" ? NDA_SEO_TABS.flatMap((tab) => paperTabDbValues(tab)) : paperTabDbValues(null))
          .eq("exam", exam)
          .ilike("subject", subj)
          .order("year", { ascending: false })
          .order("q_num", { ascending: true })
          .order("id", { ascending: true })
          .range(start, start + pageSize - 1);

        if (error) {
          throw new Error("SEO archive query failed");
        }
        if (!data || data.length === 0) break;
        allRows.push(...data);
        if (data.length < pageSize) break;
        start += pageSize;
      }

      if (allRows.length === 0) return null;

      const questions: PublicQuestion[] = allRows.map((r) => ({
        id: String(r.id),
        questionId: String(r.question_id || ""),
        exam: String(r.exam || ""),
        year: Number(r.year),
        cycle: r.cycle ? String(r.cycle) : null,
        paper: r.paper ? String(r.paper) : null,
        qNum: r.q_num !== null && r.q_num !== undefined ? Number(r.q_num) : null,
        subject: String(r.subject || ""),
        topic: r.topic ? String(r.topic) : null,
        subtopic: r.subtopic ? String(r.subtopic) : null,
        theme: r.theme ? String(r.theme) : null,
        question: String(r.question || ""),
        optA: r.opt_a ? String(r.opt_a) : null,
        optB: r.opt_b ? String(r.opt_b) : null,
        optC: r.opt_c ? String(r.opt_c) : null,
        optD: r.opt_d ? String(r.opt_d) : null,
        finalOpt: r.final_opt ? String(r.final_opt) : null,
        explanation: r.explanation ? String(r.explanation) : null,
        source: r.source ? String(r.source) : null,
        verifiedStatus: r.verified_status ? String(r.verified_status) : null,
        difficultyScore:
          r.difficulty_score !== null && r.difficulty_score !== undefined
            ? Number(r.difficulty_score)
            : null,
        difficultyCategory: r.difficulty_category
          ? String(r.difficulty_category)
          : null,
      }));

      const yearMap = new Map<number, number>();
      const topicMap = new Map<string, number>();

      for (const q of questions) {
        yearMap.set(q.year, (yearMap.get(q.year) || 0) + 1);
        if (q.topic && q.topic.trim()) {
          const t = q.topic.trim();
          topicMap.set(t, (topicMap.get(t) || 0) + 1);
        }
      }

      const years: YearStat[] = Array.from(yearMap.entries())
        .map(([year, count]) => ({ year, count }))
        .sort((a, b) => b.year - a.year);

      const topics: TopicStat[] = Array.from(topicMap.entries())
        .map(([topic, count]) => ({ topic, count }))
        .sort((a, b) => b.count - a.count);

      return {
        exam: examDb,
        examSlug: examToSlug(examDb),
        subject: questions[0]?.subject || subjectName,
        subjectSlug: subjectToSlug(subjectName),
        totalQuestions: questions.length,
        years,
        topics,
        questions,
      };
    },
    [`seo-subject-archive-${examDb}-${subjectToSlug(subjectName)}`],
    { revalidate: 3600 }
  );

  return fetchArchive(examDb, subjectName);
}

export async function getTopicArchive(
  examDb: string,
  subjectName: string,
  topicName: string
): Promise<TopicArchive | null> {
  const subjectArchive = await getSubjectArchive(examDb, subjectName);
  if (!subjectArchive) return null;

  const questions = subjectArchive.questions.filter(
    (q) => q.topic?.trim().toLowerCase() === topicName.trim().toLowerCase()
  );
  if (questions.length === 0) return null;

  const yearMap = new Map<number, number>();
  for (const q of questions) {
    yearMap.set(q.year, (yearMap.get(q.year) || 0) + 1);
  }

  return {
    exam: examDb,
    examSlug: examToSlug(examDb),
    subject: subjectArchive.subject,
    subjectSlug: subjectArchive.subjectSlug,
    topic: topicName,
    topicSlug: topicToSlug(topicName),
    totalQuestions: questions.length,
    years: Array.from(yearMap.entries())
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => b.year - a.year),
    questions,
  };
}

// ─── Sitemap Generator Helper ─────────────────────────────────────────────────

export interface EligibleRoute {
  path: string;
  priority: number;
}

/**
 * Calculates the exact set of eligible public SEO routes from real database data.
 * Guarantees zero 404s or empty combinations in the sitemap.
 */
export async function getAllEligibleSeoRoutes(): Promise<EligibleRoute[]> {
  const rows = await getCachedQuestionsMeta();
  return eligibleSeoRoutesFromRows(rows);
}

export function eligibleSeoRoutesFromRows(rows: QuestionMetaRow[]): EligibleRoute[] {
  const routes: EligibleRoute[] = [];

  // 1. Group rows by exam
  const examMap = new Map<string, QuestionMetaRow[]>();
  for (const r of rows) {
    // Only canonical DB values accepted by the public route loaders.
    if (!Object.values(EXAM_SLUG_TO_DB).includes(r.exam) || !Number.isInteger(r.year)
      || !/^\d{4}$/.test(String(r.year)) || !subjectToSlug(r.subject)
      || /^\d+$/.test(subjectToSlug(r.subject))) continue;
    if (!examMap.has(r.exam)) examMap.set(r.exam, []);
    examMap.get(r.exam)!.push(r);
  }

  for (const [examDb, eRows] of examMap.entries()) {
    const examSlug = examToSlug(examDb);

    // /exams/{exam} (priority 0.9)
    routes.push({
      path: `/exams/${examSlug}`,
      priority: 0.9,
    });

    // /pyqs/{exam} (priority 0.9)
    routes.push({
      path: `/pyqs/${examSlug}`,
      priority: 0.9,
    });

    // Subject-intent routes for this exam across all years: /pyqs/{exam}/{subject} (priority 0.85)
    const examSubjectMap = new Map<string, number>();
    for (const r of eRows) {
      if (r.subject) {
        examSubjectMap.set(r.subject, (examSubjectMap.get(r.subject) || 0) + 1);
      }
    }
    for (const [subj, count] of examSubjectMap.entries()) {
      if (count > 0) {
        const subSlug = subjectToSlug(subj);
        routes.push({
          path: `/pyqs/${examSlug}/${subSlug}`,
          priority: 0.85,
        });
      }
    }

    // Index topic pages only when the exam+subject+topic combination has enough
    // real questions to be independently useful. Compute this from the cached
    // lightweight metadata scan rather than loading full question archives.
    const topicCounts = new Map<string, { subject: string; topic: string; count: number }>();
    for (const r of eRows) {
      if (!r.topic) continue;
      const key = `${r.subject}::${r.topic}`;
      const current = topicCounts.get(key);
      topicCounts.set(key, {
        subject: r.subject,
        topic: r.topic,
        count: (current?.count || 0) + 1,
      });
    }
    for (const { subject, topic, count } of topicCounts.values()) {
      if (count >= MIN_INDEXABLE_TOPIC_QUESTIONS && topicToSlug(topic)) {
        routes.push({
          path: `/pyqs/${examSlug}/${subjectToSlug(subject)}/${topicToSlug(topic)}`,
          priority: 0.75,
        });
      }
    }

    // Group by year
    const yearMap = new Map<number, QuestionMetaRow[]>();
    for (const r of eRows) {
      if (!yearMap.has(r.year)) yearMap.set(r.year, []);
      yearMap.get(r.year)!.push(r);
    }

    for (const [year, yRows] of yearMap.entries()) {
      // /pyqs/{exam}/{year} (priority 0.8)
      routes.push({
        path: `/pyqs/${examSlug}/${year}`,
        priority: 0.8,
      });

      // Group by subject in this year
      const subjectMap = new Map<string, number>();
      for (const r of yRows) {
        subjectMap.set(r.subject, (subjectMap.get(r.subject) || 0) + 1);
      }

      for (const [subject, count] of subjectMap.entries()) {
        if (count > 0) {
          const subSlug = subjectToSlug(subject);
          // /pyqs/{exam}/{year}/{subject} (priority 0.7)
          routes.push({
            path: `/pyqs/${examSlug}/${year}/${subSlug}`,
            priority: 0.7,
          });
        }
      }
    }
  }

  return Array.from(new Map(routes.map((route) => [route.path, route])).values());
}

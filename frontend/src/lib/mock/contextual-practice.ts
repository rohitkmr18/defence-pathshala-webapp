import {
  optionalBankGk, sectionalCatalogue, sectionalExamLabels, sectionalIntentPool, sectionalMixed,
  type SectionalExamCode, type SectionalMockIntent,
} from "./paid-mock-intent";

/** Explicit vocabulary bridges only. Free-form PYQ topics never become unsupported purchase targets. */
export type SectionalRecommendation = SectionalMockIntent & { count: 25 };
type Scope = { exam?: unknown; subject?: unknown; topic?: unknown; kind?: unknown; available?: unknown };
type Availability = { pools?: unknown; order?: unknown; canStart?: unknown; layoutOnly?: unknown };
const normalize = (label: string) => label.trim().toLowerCase().replace(/\s+/g, " ");
const byLabel = (labels: readonly string[], search: string) => labels.find(label => normalize(label) === normalize(search));
const science = ["Physics", "Chemistry", "Biology"] as const;

function examOf(exam: string): SectionalExamCode | null {
  switch (normalize(exam)) {
    case "cds": return "CDS";
    case "nda": return "NDA";
    case "capf": case "capf-ac": case "capf (ac)": return "CAPF";
    case "afcat": return "AFCAT";
    default: return null;
  }
}

function subjectPools(exam: SectionalExamCode, paper: 0 | 1) {
  const base = sectionalCatalogue[sectionalExamLabels[exam]][paper]?.pools ?? [];
  return exam === "CAPF" || exam === "CDS" ? [...base, ...optionalBankGk.map(sectionalMixed)] : base;
}

export function sectionalCandidates(exam: string, subject: string, topic: string): SectionalRecommendation[] {
  const target = examOf(exam);
  if (!target) return [];
  if (["mathematics", "maths"].includes(normalize(subject))) {
    const mathsTopic = target === "NDA" && byLabel(subjectPools(target, 0).map(pool => pool.category), topic);
    return mathsTopic ? [{ exam: target, paper: 0, subject: "Mathematics", topic: mathsTopic, count: 25, kind: "sectional" }] : [];
  }
  const paper = target === "NDA" ? 1 : 0;
  const standaloneScience = byLabel(science, subject);
  const label = standaloneScience ? "Science & Technology" : subject;
  const pool = subjectPools(target, paper).find(item => normalize(item.category) === normalize(label));
  if (!pool) return [];
  const preferredTopic = byLabel(pool.topics ?? [], standaloneScience || topic);
  const mixed: SectionalRecommendation = { exam: target, paper, subject: pool.category, topic: "", count: 25 as const, kind: "sectional" as const };
  return [...(preferredTopic ? [{ ...mixed, topic: preferredTopic }] : []), ...(pool.mixed ? [mixed] : [])];
}

/** Guests can check a published pool, but freshness and the debit are rechecked when signed in. */
export function availableSectional(candidates: SectionalRecommendation[], data: Availability, guest: boolean) {
  const list = guest ? data.order : data.pools;
  if (!Array.isArray(list) || !guest && (data.canStart !== true || data.layoutOnly === true)) return null;
  return candidates.find(option => {
    const expected = sectionalIntentPool(option);
    return list.some((record: unknown) => {
      if (!record || typeof record !== "object") return false;
      const scope = record as Scope;
      return scope.exam === expected.exam && scope.subject === expected.subject && scope.topic === expected.topic && scope.kind === expected.kind
        && (guest || typeof scope.available === "number" && Number.isSafeInteger(scope.available) && scope.available >= 1);
    });
  }) ?? null;
}

export type ContextualFullPaper = "cds-gk" | "capf-p1" | "nda-maths" | "nda-gat" | "afcat-full";
export function fullPaperForSectional(exam: string, subject: string): { exam: SectionalExamCode; paper: ContextualFullPaper; label: string } | null {
  const kind = examOf(exam);
  if (!kind) return null;
  if (kind === "NDA" && normalize(subject) === "mathematics") return { exam: kind, paper: "nda-maths", label: "NDA Mathematics full mock" };
  if (!subjectPools(kind, kind === "NDA" ? 1 : 0).some(pool => normalize(pool.category) === normalize(subject))) return null;
  if (kind === "CDS") return { exam: kind, paper: "cds-gk", label: "CDS GK full mock" };
  if (kind === "CAPF") return { exam: kind, paper: "capf-p1", label: "CAPF Paper I full mock" };
  if (kind === "AFCAT") return { exam: kind, paper: "afcat-full", label: "AFCAT full mock" };
  return { exam: kind, paper: "nda-gat", label: "NDA GAT full mock" };
}

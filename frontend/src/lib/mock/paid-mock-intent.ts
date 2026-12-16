import { isMockPaperId, mockCatalogueHref, type MockPaperId } from "./papers";
import { isUuid } from "../wallet/validate";

const maths = ["Algebra", "Analytical Geometry", "Differential Calculus", "Integral Calculus and Differential Equations", "Matrices and Determinants", "Probability", "Statistics", "Trigonometry", "Vector Algebra"] as const;
const history = ["Ancient History", "Medieval History", "Modern History", "Art & Culture", "World History"] as const;
const science = ["Physics", "Chemistry", "Biology"] as const;
const bankScience = [...science, "ICT & Computing", "Space Technology & Astronomy", "Defence Technology"] as const;
export const sectionalExamLabels = { NDA: "NDA", CDS: "CDS", CAPF: "CAPF (AC)", AFCAT: "AFCAT" } as const;
export type SectionalExamCode = keyof typeof sectionalExamLabels;
export type SectionalExam = (typeof sectionalExamLabels)[SectionalExamCode];
export type SectionalPool = { category: string; mixed?: boolean; topics?: readonly string[] };
type Paper = { label: string; subject?: string; pools: readonly SectionalPool[] };
export const sectionalMixed = (category: string): SectionalPool => ({ category, mixed: true });
const bankGk: readonly SectionalPool[] = [sectionalMixed("Geography"), sectionalMixed("Polity"), sectionalMixed("Economy"), { category: "History", mixed: true, topics: history }, { category: "Science & Technology", mixed: true, topics: bankScience }];
export const optionalBankGk = ["Environment", "International Relations", "Defence & Security"] as const;
export const sectionalCatalogue: Record<SectionalExam, readonly Paper[]> = {
  NDA: [
    { label: "Mathematics", pools: maths.map((category) => ({ category })) },
    { label: "General Ability Test (GAT)", subject: "GK", pools: [sectionalMixed("Geography"), sectionalMixed("Polity"), sectionalMixed("Economy"), sectionalMixed("Environment"), sectionalMixed("International Relations"), { category: "Science & Technology", mixed: true, topics: science }] },
  ],
  CDS: [{ label: "General Knowledge", pools: bankGk }],
  "CAPF (AC)": [{ label: "Paper I", pools: bankGk }],
  AFCAT: [{ label: "AFCAT", pools: ["English", "Numerical Ability", "General Knowledge", "Reasoning"].map(sectionalMixed) }],
};

export type FullMockIntent = { kind: "full"; paper: MockPaperId | "afcat-full"; testId: string };
export type SectionalMockIntent = { kind: "sectional"; exam: SectionalExamCode; paper: 0 | 1; subject: string; topic: string; count: 25 | 50 };
export type PaidMockIntent = FullMockIntent | SectionalMockIntent;
const MAX_RAW = 350;
/** Coins for one full mock. Must match dp_wallet.products.coin_price (its check constraint). */
export const FULL_MOCK_COINS = 30;
export const sectionalCoinCost = (count: 25 | 50) => count === 25 ? 10 : 15;
export const normalizeSectionalTopic = (value: string) => value === "Biology" ? "Biology/Life Sciences" : value === "Defence Technology" ? "Defence & Military Technology" : value;

export function parsePaidMockIntent(raw: unknown): PaidMockIntent | null {
  if (typeof raw !== "string" || !raw || raw.length > MAX_RAW) return null;
  try {
    const item: unknown = JSON.parse(raw);
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const x = item as Record<string, unknown>;
    if (x.kind === "full" && Object.keys(x).length === 3 &&
        (isMockPaperId(x.paper) || x.paper === "afcat-full") && isUuid(x.testId)) {
      return { kind: "full", paper: x.paper, testId: x.testId.toLowerCase() };
    }
    if (x.kind !== "sectional" || Object.keys(x).length !== 6 ||
        typeof x.exam !== "string" || !Object.prototype.hasOwnProperty.call(sectionalExamLabels, x.exam) ||
        (x.paper !== 0 && x.paper !== 1) || (x.count !== 25 && x.count !== 50) ||
        typeof x.subject !== "string" || typeof x.topic !== "string") return null;
    const exam = x.exam as SectionalExamCode;
    const base = sectionalCatalogue[sectionalExamLabels[exam]][x.paper];
    if (!base) return null;
    const mathsPaper = exam === "NDA" && x.paper === 0;
    if (mathsPaper && x.subject !== "Mathematics") return null;
    const area = mathsPaper ? x.topic : x.subject;
    const pool = base.pools.find(p => p.category === area) ??
      ((exam === "CDS" || exam === "CAPF") && (optionalBankGk as readonly string[]).includes(area) ? sectionalMixed(area) : null);
    if (!pool) return null;
    if (!mathsPaper && (x.topic === "" ? !pool.mixed : !pool.topics?.includes(x.topic))) return null;
    return { kind: "sectional", exam, paper: x.paper, subject: x.subject, topic: x.topic, count: x.count };
  } catch { return null; }
}

export const encodePaidMockIntent = (intent: PaidMockIntent) => JSON.stringify(intent);
export function sectionalIntentPool(intent: SectionalMockIntent) {
  const maths = intent.exam === "NDA" && intent.paper === 0;
  return { exam: intent.exam, subject: intent.subject, topic: normalizeSectionalTopic(intent.topic) || intent.subject, kind: maths || intent.topic ? "topic" : "mixed" } as const;
}
export function mockIntentHref(intent: PaidMockIntent): string {
  if (intent.kind === "full") {
    return intent.paper === "afcat-full"
      ? "/afcat/lab?" + new URLSearchParams({ testId: intent.testId })
      : mockCatalogueHref(intent.paper, intent.testId);
  }
  const p = new URLSearchParams({ mode: "sectional", intent: encodePaidMockIntent(intent) });
  // Preserve the diagnostic banner for the exact previously shared selection.
  if (intent.exam === "CDS" && intent.subject === "Geography" && !intent.topic && intent.count === 25) p.set("start", "cds-gk-25");
  return "/mock-tests?" + p;
}
export function walletIntentHref(intent: PaidMockIntent, step?: "claim" | "recharge") {
  const p = new URLSearchParams({ intent: encodePaidMockIntent(intent) });
  if (step) p.set("step", step);
  return "/dashboard/wallet?" + p;
}
export function welcomeIntentHref(intent: PaidMockIntent) {
  return "/auth/welcome-coins?" + new URLSearchParams({ intent: encodePaidMockIntent(intent) });
}

export function sectionalIntentLabel(intent: SectionalMockIntent) {
  const paper = sectionalCatalogue[sectionalExamLabels[intent.exam]][intent.paper]?.label;
  const selections: string[] = [];
  for (const label of [sectionalExamLabels[intent.exam], paper, intent.subject, intent.topic]) {
    if (label && !selections.includes(label)) selections.push(label);
  }
  return selections.join(" · ") + " · " + intent.count + " questions";
}

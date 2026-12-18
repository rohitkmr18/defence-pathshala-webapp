// ─────────────────────────────────────────────────────────────────────────────
// Monthly Current Affairs capsules — read online only.
// Pages are pre-rendered images under /public/monthly-capsule/<edition>/.
// The source PDF is intentionally NOT shipped to the browser.
// ─────────────────────────────────────────────────────────────────────────────

export interface CapsuleSection {
  title: string;
  page: number;
}

/** A clickable area on a page image, in percentages of the page box. */
export interface CapsuleHotspot {
  page: number;
  target: number;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Coin-gated capsule: the first `freePages` pages are public, the rest need `coins` once. */
export interface CapsuleUnlock {
  coins: number;
  freePages: number;
  /** Wallet product id (engine "capsule"); must match the row inserted by the capsule-product migration. */
  productId: string;
}

export interface MonthlyCapsule {
  edition: string; // YYYY-MM
  label: string; // "October 2026"
  title: string;
  description: string;
  pageCount: number;
  pageWidth: number;
  pageHeight: number;
  publishedOn: string; // YYYY-MM-DD
  highlights: string[];
  sections: CapsuleSection[];
  contentsPage: number;
  unlock?: CapsuleUnlock;
  hotspots?: CapsuleHotspot[];
}

/** Link areas of the November 2026 capsule: contents rows, the INDEX link in each header and each MCQ's ANSWER link. */
const NOV_2026_HOTSPOTS: CapsuleHotspot[] = [
  { page: 2, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 3, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 3, target: 4, label: "Go to page 4", left: 6.67, top: 14.26, width: 86.67, height: 5.49 },
  { page: 3, target: 5, label: "Go to page 5", left: 6.67, top: 20.56, width: 86.67, height: 5.49 },
  { page: 3, target: 6, label: "Go to page 6", left: 6.67, top: 26.86, width: 86.67, height: 5.49 },
  { page: 3, target: 12, label: "Go to page 12", left: 6.67, top: 33.16, width: 86.67, height: 5.49 },
  { page: 3, target: 15, label: "Go to page 15", left: 6.67, top: 39.46, width: 86.67, height: 5.49 },
  { page: 3, target: 19, label: "Go to page 19", left: 6.67, top: 45.76, width: 86.67, height: 5.49 },
  { page: 3, target: 22, label: "Go to page 22", left: 6.67, top: 52.05, width: 86.67, height: 5.49 },
  { page: 3, target: 26, label: "Go to page 26", left: 6.67, top: 58.35, width: 86.67, height: 5.49 },
  { page: 3, target: 31, label: "Go to page 31", left: 6.67, top: 64.65, width: 86.67, height: 5.49 },
  { page: 3, target: 34, label: "Go to page 34", left: 6.67, top: 70.95, width: 86.67, height: 5.49 },
  { page: 3, target: 36, label: "Go to page 36", left: 6.67, top: 77.25, width: 86.67, height: 5.49 },
  { page: 3, target: 44, label: "Go to page 44", left: 6.67, top: 83.55, width: 86.67, height: 5.49 },
  { page: 3, target: 47, label: "Go to page 47", left: 6.67, top: 89.85, width: 86.67, height: 5.49 },
  { page: 4, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 5, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 6, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 7, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 8, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 9, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 10, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 11, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 12, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 13, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 14, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 15, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 16, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 17, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 18, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 19, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 20, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 21, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 22, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 23, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 24, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 25, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 26, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 27, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 28, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 29, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 30, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 31, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 32, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 33, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 34, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 35, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 36, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 36, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 36, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 36, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 39.96, width: 6.39, height: 1.14 },
  { page: 36, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 58.71, width: 6.39, height: 1.14 },
  { page: 36, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 77.46, width: 6.39, height: 1.14 },
  { page: 37, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 37, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 37, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 32.22, width: 6.39, height: 1.14 },
  { page: 37, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 47.58, width: 6.39, height: 1.14 },
  { page: 37, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 60.03, width: 6.39, height: 1.14 },
  { page: 37, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 72.49, width: 6.39, height: 1.14 },
  { page: 38, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 38, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 38, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 38, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 44.68, width: 6.39, height: 1.14 },
  { page: 38, target: 44, label: "Go to the answer, page 44", left: 84.44, top: 57.13, width: 6.39, height: 1.14 },
  { page: 38, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 75.88, width: 6.39, height: 1.14 },
  { page: 39, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 39, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 39, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 39, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 44.68, width: 6.39, height: 1.14 },
  { page: 39, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 63.42, width: 6.39, height: 1.14 },
  { page: 39, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 75.88, width: 6.39, height: 1.14 },
  { page: 40, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 40, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 40, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 40, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 44.68, width: 6.39, height: 1.14 },
  { page: 40, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 57.13, width: 6.39, height: 1.14 },
  { page: 40, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 69.59, width: 6.39, height: 1.14 },
  { page: 41, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 41, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 41, target: 45, label: "Go to the answer, page 45", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 41, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 46.25, width: 6.39, height: 1.14 },
  { page: 41, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 58.71, width: 6.39, height: 1.14 },
  { page: 41, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 75.88, width: 6.39, height: 1.14 },
  { page: 42, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 42, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 42, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 42, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 44.68, width: 6.39, height: 1.14 },
  { page: 42, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 57.13, width: 6.39, height: 1.14 },
  { page: 42, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 69.59, width: 6.39, height: 1.14 },
  { page: 43, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 43, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 13.47, width: 6.39, height: 1.14 },
  { page: 43, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 25.93, width: 6.39, height: 1.14 },
  { page: 43, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 38.38, width: 6.39, height: 1.14 },
  { page: 43, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 58.71, width: 6.39, height: 1.14 },
  { page: 43, target: 46, label: "Go to the answer, page 46", left: 84.44, top: 77.46, width: 6.39, height: 1.14 },
  { page: 44, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 45, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 46, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 },
  { page: 47, target: 3, label: "Back to contents", left: 78.0, top: 0.0, width: 20.0, height: 4.6 }
];

export const MONTHLY_CAPSULES: MonthlyCapsule[] = [
  {
    edition: "2026-11",
    label: "November 2026",
    title: "November 2026 Current Affairs Capsule",
    description:
      "All of November 2026 for AFCAT, CDS, NDA and CAPF in one visual capsule: defence, international relations, economy, polity, environment and geography, science, sports and awards, with 40 MCQs and an answer key with traps.",
    pageCount: 48,
    pageWidth: 1215,
    pageHeight: 1720,
    publishedOn: "2026-12-19",
    highlights: ["48 pages", "74 dated stories", "40 MCQs + traps", "Exam hooks & static GK link-ups"],
    contentsPage: 3,
    unlock: { coins: 20, freePages: 5, productId: "42a16887-c9b5-4906-8cd5-9f1c6aa7af5a" },
    hotspots: NOV_2026_HOTSPOTS,
    sections: [
      { title: "About the author", page: 2 },
      { title: "Contents", page: 3 },
      { title: "November at a glance", page: 4 },
      { title: "10 numbers to remember", page: 5 },
      { title: "Defence & Security", page: 6 },
      { title: "International Relations", page: 12 },
      { title: "Economy", page: 15 },
      { title: "Polity & Governance", page: 19 },
      { title: "Environment & Geography", page: 22 },
      { title: "Science & Technology", page: 26 },
      { title: "Sports", page: 31 },
      { title: "Awards, Reports & Days", page: 34 },
      { title: "MCQ Practice", page: 36 },
      { title: "Answer Key & Traps", page: 44 },
      { title: "Where do you stand?", page: 47 },
    ],
  },
  {
    edition: "2026-10",
    label: "October 2026",
    title: "October 2026 Current Affairs Capsule",
    description:
      "All of October 2026 for AFCAT, CDS, NDA and CAPF in one visual capsule: defence, international relations, economy, polity, environment, science, geography, sports and awards, with 52 MCQs and an answer key.",
    pageCount: 49,
    pageWidth: 1215,
    pageHeight: 1720,
    publishedOn: "2026-11-05",
    highlights: ["49 pages", "9 subject sections", "52 MCQs + answer key", "Exam hooks & static GK link-ups"],
    contentsPage: 2,
    sections: [
      { title: "Contents", page: 2 },
      { title: "October at a glance", page: 3 },
      { title: "10 numbers to remember", page: 4 },
      { title: "Defence & Security", page: 5 },
      { title: "International Relations", page: 12 },
      { title: "Economy & Banking", page: 16 },
      { title: "Polity & Governance", page: 21 },
      { title: "Environment & Ecology", page: 24 },
      { title: "Science & Technology", page: 28 },
      { title: "Geography & Disasters", page: 31 },
      { title: "Sports", page: 34 },
      { title: "Awards, Reports & Days", page: 35 },
      { title: "MCQ Practice", page: 37 },
      { title: "Answer Key", page: 45 },
      { title: "Where do you stand?", page: 48 },
    ],
  },
];

export function getMonthlyCapsule(edition: string): MonthlyCapsule | null {
  return MONTHLY_CAPSULES.find((c) => c.edition === edition) ?? null;
}

export function latestMonthlyCapsule(): MonthlyCapsule | null {
  return [...MONTHLY_CAPSULES].sort((a, b) => (a.edition < b.edition ? 1 : -1))[0] ?? null;
}

export function capsulePageSrc(edition: string, page: number): string {
  return `/monthly-capsule/${edition}/page-${String(page).padStart(2, "0")}.webp`;
}

/** Section a page belongs to (the last section starting at or before it). */
export function sectionForPage(capsule: MonthlyCapsule, page: number): CapsuleSection | null {
  let current: CapsuleSection | null = null;
  for (const s of capsule.sections) if (s.page <= page) current = s;
  return current;
}

/**
 * Clickable areas recreating the PDF's internal links on the page images:
 * the contents rows (page 2) and the "INDEX ↑" link in each page header.
 */
export function capsuleHotspots(capsule: MonthlyCapsule): CapsuleHotspot[] {
  if (capsule.hotspots) return capsule.hotspots;
  if (capsule.edition !== "2026-10") return [];
  const H = 796; // reference height of the contents layout
  const rows: Array<[number, number, number, string]> = [
    [136, 170, 3, "October at a glance"],
    [176, 210, 4, "10 numbers to remember"],
    [216, 258, 5, "Defence & Security"],
    [264, 306, 12, "International Relations"],
    [312, 354, 16, "Economy & Banking"],
    [360, 402, 21, "Polity & Governance"],
    [408, 450, 24, "Environment & Ecology"],
    [456, 498, 28, "Science & Technology"],
    [504, 546, 31, "Geography & Disasters"],
    [552, 594, 34, "Sports"],
    [600, 642, 35, "Awards, Reports & Days"],
    [648, 690, 37, "MCQ Practice"],
    [696, 730, 45, "Answer Key"],
  ];
  const contents: CapsuleHotspot[] = rows.map(([y0, y1, target, label]) => ({
    page: capsule.contentsPage,
    target,
    label: `Go to ${label}, page ${target}`,
    left: 5.3,
    top: (y0 / H) * 100,
    width: 89.4,
    height: ((y1 - y0) / H) * 100,
  }));
  const index: CapsuleHotspot[] = [];
  for (let page = 3; page <= 48; page++) {
    index.push({
      page,
      target: capsule.contentsPage,
      label: "Back to contents",
      left: 78,
      top: 0.4,
      width: 19,
      height: 3.2,
    });
  }
  return [...contents, ...index];
}

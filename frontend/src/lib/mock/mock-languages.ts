// Verified whole-paper language coverage, keyed by immutable release code.
const FULL_BILINGUAL_CODES = new Set([
  "CAPF-P1-M02-V1",
  "CDS-GK-FLAGSHIP-A-RC1",
  "CDS-GK-M03-V1",
  "CDS-MATH-M01-V1",
  "NDA-MATH-M01-V1",
  "NDA-MATH-M02-V1",
]);

export function mockLanguageCoverage(code: string | undefined) {
  if (code === "NDA-GAT-FM01-RC1") return "gk" as const;
  if (code && FULL_BILINGUAL_CODES.has(code)) return "full" as const;
  return null;
}

export function mockLanguageBadge(code: string | undefined) {
  const coverage = mockLanguageCoverage(code);
  return coverage === "full" ? "Bilingual · English / हिंदी"
    : coverage === "gk" ? "GK bilingual · English / हिंदी" : null;
}

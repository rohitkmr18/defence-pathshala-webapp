/** Shareable entry to an existing paid sectional pool. Never grants coins or starts a test. */
export const CDS_DIAGNOSTIC_PRESET = "cds-gk-25";
export const CDS_DIAGNOSTIC_HREF = "/mock-tests?mode=sectional&start=" + CDS_DIAGNOSTIC_PRESET;
export const CDS_DIAGNOSTIC_WALLET = "/dashboard/wallet?from=" + CDS_DIAGNOSTIC_PRESET;
export const CDS_DIAGNOSTIC_SUBJECT = "Geography";
export function isCdsDiagnosticPreset(value: unknown): value is typeof CDS_DIAGNOSTIC_PRESET {
  return value === CDS_DIAGNOSTIC_PRESET;
}

// These are display identifiers only. Database IDs, source codes, sessions and entitlements stay unchanged.
const CDS_RELEASE = [
  { paper: "cds-english", flagship: "CDS-ENG-FLAGSHIP-A-RC1", legacy: "CDS-ENG-M01-V1", label: "CDS English" },
  { paper: "cds-gk", flagship: "CDS-GK-FLAGSHIP-A-RC1", legacy: "CDS-GK-M01-V1", label: "CDS GK" },
] as const;

export function legacyCdsSuccessor(code: string | undefined) {
  return CDS_RELEASE.find(({ legacy }) => legacy === code)?.flagship;
}

export function cdsMockPublicNumber(code: string | undefined, published: ReadonlySet<string>) {
  const row = CDS_RELEASE.find(({ flagship, legacy }) => flagship === code || legacy === code);
  if (!row || !published.has(row.flagship)) return undefined;
  return code === row.flagship ? 1 : 2;
}

export function cdsMockTitle(row: { code?: string; title: string }, published: ReadonlySet<string>) {
  const mapping = CDS_RELEASE.find(({ legacy }) => legacy === row.code);
  return mapping && published.has(mapping.flagship) ? `${mapping.label} Full Mock 02` : row.title;
}

/** A shared legacy URL receives a one-item catalogue; use its resolved label instead of position 1. */
export function mockCatalogueOrdinal(row: { code: string; title: string }, position: number) {
  if (row.code === "CDS-GK-M03-V1") return 3;
  const mapping = CDS_RELEASE.find(({ legacy }) => legacy === row.code);
  return mapping && row.title === `${mapping.label} Full Mock 02` ? 2 : position;
}

export function compareMockPresentation(
  a: { code?: string; title: string },
  b: { code?: string; title: string },
  published: ReadonlySet<string>,
) {
  return (cdsMockPublicNumber(a.code, published) ?? 3) - (cdsMockPublicNumber(b.code, published) ?? 3)
    || (a.code ?? a.title ?? "").localeCompare(b.code ?? b.title ?? "", "en", { numeric: true });
}

/** Call only with published rows or confirmed codes; attached historic rows are not evidence of publication. */
export function presentMockCatalogue<T extends { code: string; title: string }>(rows: readonly T[], additionalPublished: readonly string[] = []): T[] {
  const published = new Set([...rows.map(({ code }) => code), ...additionalPublished]);
  return rows.map((row) => ({ ...row, title: cdsMockTitle(row, published) }))
    .sort((a, b) => compareMockPresentation(a, b, published));
}

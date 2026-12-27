// These are display identifiers only. Database IDs, source codes, sessions and entitlements stay unchanged.
export const CDS_ENGLISH_NEW_FIRST = "CDS-ENG-M02-V1";
const CDS_ENGLISH_FLAGSHIP = "CDS-ENG-FLAGSHIP-A-RC1";
const CDS_ENGLISH_LEGACY = "CDS-ENG-M01-V1";

export function relatedCdsPresentationCodes(code: string | undefined): string[] {
  if (code === CDS_ENGLISH_NEW_FIRST || code === CDS_ENGLISH_FLAGSHIP || code === CDS_ENGLISH_LEGACY)
    return [CDS_ENGLISH_NEW_FIRST, CDS_ENGLISH_FLAGSHIP, CDS_ENGLISH_LEGACY];
  const successor = legacyCdsSuccessor(code);
  return successor ? [successor] : [];
}

const CDS_RELEASE = [
  { paper: "cds-english", flagship: "CDS-ENG-FLAGSHIP-A-RC1", legacy: "CDS-ENG-M01-V1", label: "CDS English" },
  { paper: "cds-gk", flagship: "CDS-GK-FLAGSHIP-A-RC1", legacy: "CDS-GK-M01-V1", label: "CDS GK" },
] as const;

export function legacyCdsSuccessor(code: string | undefined) {
  return CDS_RELEASE.find(({ legacy }) => legacy === code)?.flagship;
}

export function cdsMockPublicNumber(code: string | undefined, published: ReadonlySet<string>) {
  if (published.has(CDS_ENGLISH_NEW_FIRST)) {
    if (code === CDS_ENGLISH_NEW_FIRST) return 1;
    if (code === CDS_ENGLISH_FLAGSHIP) return 2;
    if (code === CDS_ENGLISH_LEGACY) return published.has(CDS_ENGLISH_FLAGSHIP) ? 3 : 2;
  }
  const row = CDS_RELEASE.find(({ flagship, legacy }) => flagship === code || legacy === code);
  if (!row || !published.has(row.flagship)) return undefined;
  return code === row.flagship ? 1 : 2;
}

export function cdsMockTitle(row: { code?: string; title: string }, published: ReadonlySet<string>) {
  if (row.code?.startsWith("CDS-ENG-") && published.has(CDS_ENGLISH_NEW_FIRST)) {
    const number = cdsMockPublicNumber(row.code, published);
    if (number) return `CDS English Full Mock ${String(number).padStart(2, "0")}`;
  }
  const mapping = CDS_RELEASE.find(({ legacy }) => legacy === row.code);
  return mapping && published.has(mapping.flagship) ? `${mapping.label} Full Mock 02` : row.title;
}

/** A shared legacy URL receives a one-item catalogue; use its resolved label instead of position 1. */
export function mockCatalogueOrdinal(row: { code: string; title: string }, position: number) {
  if ([CDS_ENGLISH_NEW_FIRST, CDS_ENGLISH_FLAGSHIP, CDS_ENGLISH_LEGACY].includes(row.code)) {
    const number = /^CDS English Full Mock 0([1-3])$/.exec(row.title);
    if (number) return Number(number[1]);
  }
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

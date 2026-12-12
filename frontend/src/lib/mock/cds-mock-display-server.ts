import { cdsMockTitle, legacyCdsSuccessor } from "@/lib/mock/cds-mock-order";
import type { mockAdmin } from "@/lib/mock/server";

type Db = ReturnType<typeof mockAdmin>;
type Row = { code: string; title: string };

export async function publishedCdsSuccessors(db: Db, rows: readonly Row[]): Promise<string[]> {
  const wanted = [...new Set(rows.map(({ code }) => legacyCdsSuccessor(code)).filter((code) => code !== undefined))];
  if (!wanted.length) return [];
  try {
    const { data, error } = await db.from("mock_tests").select("code").eq("status", "PUBLISHED").in("code", wanted);
    return error ? [] : (data ?? []).map(({ code }) => code).filter((code) => wanted.includes(code));
  } catch {
    // An unavailable catalogue check should not invalidate an owned session or result.
    return [];
  }
}

export async function displayCdsMockHistory<T extends Row>(db: Db, rows: readonly T[]): Promise<T[]> {
  const published = new Set(await publishedCdsSuccessors(db, rows));
  return rows.map((row) => ({ ...row, title: cdsMockTitle(row, published) }));
}

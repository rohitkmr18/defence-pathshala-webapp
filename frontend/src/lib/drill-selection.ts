/** Drill exposure is set membership, not answer submission. */
export const MAX_GUEST_DRILL_HISTORY = 10_000;
export const DRILL_PAGE_SIZE = 200;
const QUESTION_UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function normalizeDrillHistory(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((id): id is string => typeof id === "string" && QUESTION_UUID.test(id))
    : [];
}

export interface DrillCandidate {
  [field: string]: unknown;
  id: string;
  question_id?: unknown;
}

/**
 * Input pages must have a stable canonical order. Accumulate unseen rows first
 * and use the earliest canonical previously assigned rows only as backfill.
 * Stop scanning once enough unseen rows are found.
 */
export async function selectDrillBatch<T extends DrillCandidate>(
  readPage: (offset: number, size: number) => Promise<readonly T[]>,
  seenIds: ReadonlySet<string>,
  limit: number,
  eligible: (row: T) => boolean,
): Promise<T[]> {
  const unseen: T[] = [];
  const repeats: T[] = [];
  const emittedIds = new Set<string>();
  const emittedQuestionIds = new Set<string>();
  for (let offset = 0; ; offset += DRILL_PAGE_SIZE) {
    const page = await readPage(offset, DRILL_PAGE_SIZE);
    for (const row of page) {
      if (!eligible(row) || emittedIds.has(row.id)) continue;
      const logicalId = typeof row.question_id === "string" ? row.question_id : null;
      if (logicalId && emittedQuestionIds.has(logicalId)) continue;
      emittedIds.add(row.id);
      if (logicalId) emittedQuestionIds.add(logicalId);
      if (!seenIds.has(row.id)) {
        unseen.push(row);
        if (unseen.length === limit) return unseen;
      } else if (repeats.length < limit) {
        repeats.push(row);
      }
    }
    if (page.length < DRILL_PAGE_SIZE) break;
  }
  return [...unseen, ...repeats.slice(0, limit - unseen.length)];
}

/** Anonymous sessions stay device-local; never include account-owned sets. */
export function getGuestDrillSeenIds(getStorage: () => Storage, sessionPrefix: string): string[] {
  const ids = new Set<string>();
  try {
    const storage = getStorage();
    for (let index = storage.length - 1; index >= 0 && ids.size < MAX_GUEST_DRILL_HISTORY; index--) {
      const key = storage.key(index);
      if (!key?.startsWith(sessionPrefix)) continue;
      let session;
      try { session = JSON.parse(storage.getItem(key) ?? "null"); } catch { continue; }
      if (!session || session.cloud_status !== "local" || session.server_id || session.mode === "full_paper") continue;
      for (const id of normalizeDrillHistory(session.question_ids)) {
        ids.add(id);
        if (ids.size >= MAX_GUEST_DRILL_HISTORY) break;
      }
    }
  } catch { /* Private browsing or disabled local storage has no device history. */ }
  return [...ids];
}

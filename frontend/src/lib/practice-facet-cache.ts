type LoadResult<T> = { rows: T; complete: boolean };

export function makeFacetCache<T>(ttlMs: number, now: () => number = Date.now) {
  const cache = new Map<string, { rows: T; expires: number }>();
  const pending = new Map<string, Promise<LoadResult<T>>>();

  return async function load(key: string, fetchRows: () => Promise<LoadResult<T>>): Promise<T> {
    const hit = cache.get(key);
    if (hit && hit.expires > now()) return hit.rows;

    let request = pending.get(key);
    if (!request) {
      request = Promise.resolve().then(fetchRows).then((result) => {
        if (result.complete) cache.set(key, { rows: result.rows, expires: now() + ttlMs });
        return result;
      }).finally(() => { pending.delete(key); });
      pending.set(key, request);
    }
    return (await request).rows;
  };
}

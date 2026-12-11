export type MockProgress = {inProgressHref?:string|null; completed:number};

/** Preserve catalogue order. A completed paper stays in history, never the next new offer. */
export function nextMockForPaper<T extends {id:string; draftHref?:string}>(papers:T[],progress:ReadonlyMap<string,MockProgress>) {
  const playable=papers.filter(p=>!p.draftHref);
  return {
    next:playable.find(p=>progress.get(p.id)?.inProgressHref)
      ?? playable.find(p=>!(progress.get(p.id)?.completed)) ?? null,
    previous:playable.filter(p=>(progress.get(p.id)?.completed??0)>0),
  };
}

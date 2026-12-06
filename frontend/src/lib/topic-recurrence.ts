"use client";

import { useEffect, useState } from "react";

type Recurrence = Record<string, { span: number; topics: Record<string, number> }>;
const cache = new Map<string, Promise<Recurrence | null>>();

function load(dbPaper: string): Promise<Recurrence | null> {
  if (!cache.has(dbPaper)) {
    cache.set(dbPaper, fetch(`/api/question-bank/recurrence?dbPaper=${encodeURIComponent(dbPaper)}`)
      .then((r) => (r.ok ? (r.json() as Promise<Recurrence>) : null))
      .catch(() => null));
  }
  return cache.get(dbPaper)!;
}

/** "Asked in N of M years" for a question's topic within its exam, or null while loading / unknown. */
export function useTopicRecurrence(q: { exam: string; subject: string; topic: string; paper?: string | null }) {
  const [value, setValue] = useState<{ asked: number; span: number } | null>(null);
  const key = `${q.paper ?? ""}|${q.exam}|${q.subject}|${q.topic}`;
  useEffect(() => {
    let active = true;
    void load(q.paper ?? "").then((data) => {
      if (!active) return;
      const exam = data?.[q.exam];
      const asked = exam?.topics[`${q.subject}::${q.topic}`];
      setValue(exam && asked ? { asked, span: exam.span } : null);
    });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return value;
}

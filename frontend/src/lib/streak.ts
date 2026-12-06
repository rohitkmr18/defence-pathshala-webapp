// Daily streak from every trace of a learner showing up: answers, practice sessions, mocks and app visits.
// Days are Indian Standard Time calendar days (aspirants practise late at night; UTC would split their evening).

const IST_OFFSET_MS = 330 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** YYYY-MM-DD of the IST calendar day that contains this instant. */
export function istDay(t: number): string {
  return new Date(t + IST_OFFSET_MS).toISOString().slice(0, 10);
}

/** Accepts ISO timestamps, epoch ms, or YYYY-MM-DD day strings (already IST days). */
export function activeDaySet(traces: Iterable<string | number | null | undefined>): Set<string> {
  const days = new Set<string>();
  for (const trace of traces) {
    if (trace === null || trace === undefined || trace === "") continue;
    if (typeof trace === "string" && /^\d{4}-\d{2}-\d{2}$/.test(trace)) { days.add(trace); continue; }
    const t = typeof trace === "number" ? trace : Date.parse(trace);
    if (Number.isFinite(t)) days.add(istDay(t));
  }
  return days;
}

const shift = (day: string, by: number) => new Date(Date.parse(`${day}T00:00:00Z`) + by * DAY_MS).toISOString().slice(0, 10);

export type StreakSummary = {
  /** Consecutive active days ending today, or ending yesterday when today has no activity yet. */
  current: number;
  longest: number;
  /** Whether today already counts. */
  activeToday: boolean;
  /** Active days within the last 28 days, today included. */
  activeDays28: number;
  /** The last 28 IST days, oldest first. */
  last28: { date: string; active: boolean }[];
};

export function summarizeStreak(days: Set<string>, now = Date.now()): StreakSummary {
  const today = istDay(now);
  const activeToday = days.has(today);
  let current = 0;
  for (let d = activeToday ? today : shift(today, -1); days.has(d); d = shift(d, -1)) current++;
  let longest = 0;
  for (const d of days) {
    if (days.has(shift(d, -1))) continue; // only start counting at the first day of a run
    let run = 0;
    for (let x = d; days.has(x); x = shift(x, 1)) run++;
    longest = Math.max(longest, run);
  }
  const last28 = Array.from({ length: 28 }, (_, i) => {
    const date = shift(today, i - 27);
    return { date, active: days.has(date) };
  });
  return { current, longest: Math.max(longest, current), activeToday, activeDays28: last28.filter((d) => d.active).length, last28 };
}

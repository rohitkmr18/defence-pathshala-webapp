"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useRef, useEffect, useCallback, type ReactNode } from "react";
import {
  ArrowLeft, ArrowRight, Award, Check, ChevronDown, FileText, FastForward, ListChecks, Maximize2, Minimize2,
  Pause, PlayCircle, Play, RotateCcw, Rewind, X, PanelLeft, Trophy,
} from "lucide-react";
import { authUrl } from "@/lib/auth-redirect";
import LearnHub, { pct, type EnrolledCourse } from "@/components/learn/LearnHub";
import { courseForId, findLesson, onePerSubject } from "@/lib/learn/catalogue";
import { quizText } from "@/lib/learn/quiz-text";

type Course = EnrolledCourse;
type Kind = "video" | "reading" | "quiz" | "assessment";
type Activity = { id: string; module: string; lesson: string; kind: Kind; complete: boolean; duration: number | null };
type Content = {
  previous?: Result & { answers: number[] };
  position: number;
  assets: string[];
  questions: { stem: string; options: string[] }[];
};
type Result = { complete: boolean; score: number; review: { correct: number; explanation: string }[] };

const KIND: Record<Kind, { label: string; icon: typeof PlayCircle }> = {
  video: { label: "Lesson video", icon: PlayCircle },
  reading: { label: "Revision sheet", icon: FileText },
  quiz: { label: "Practice quiz", icon: ListChecks },
  assessment: { label: "Module test", icon: Award },
};
const primary =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl bg-ink px-4 text-sm font-extrabold text-white hover:bg-ink-3 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-700";
const ghost =
  "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-bold text-ink hover:border-slate-300 disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-blue-700";
const mmss = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const moduleName = (m: string) => m.replace(/^\d+\.\s*/, "");
const moduleNo = (m: string) => m.match(/^(\d+)\./)?.[1];

async function api<T>(action: string, course?: string, id?: string, data?: unknown): Promise<T> {
  const r = await fetch("/api/learn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, course, id, data }),
    keepalive: action === "watch",
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}

/** The address says which course and step is open, so refresh stays put and Back leaves one step at a time. */
const address = (course?: string, at?: string) =>
  "/learn/courses" + (course ? `?course=${encodeURIComponent(course)}${at ? `&at=${encodeURIComponent(at)}` : ""}` : "");

/** Unsent quiz answers, kept on this device so a refresh or a detour never loses a long test. */
const draftKey = (course: string, id: string) => `dp_learn_draft:${course}:${id}`;
function readDraft(course: string, id: string, total: number): number[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(draftKey(course, id)) ?? "[]");
    if (!Array.isArray(saved) || saved.length > total) return [];
    const out: number[] = [];
    saved.forEach((v, i) => { if ([0, 1, 2, 3].includes(v as number)) out[i] = v as number; });
    return out;
  } catch {
    return [];
  }
}
function writeDraft(course: string, id: string, answers?: number[]) {
  try {
    if (answers?.length) localStorage.setItem(draftKey(course, id), JSON.stringify(answers));
    else localStorage.removeItem(draftKey(course, id));
  } catch { /* Private browsing: the quiz still works, only the draft is not kept. */ }
}

export function ResumeCard() {
  const [course, set] = useState<Course>();
  useEffect(() => {
    api<Course[]>("list")
      .then((list) => set(onePerSubject(list).find((c) => c.done < c.total)))
      .catch(() => {});
  }, []);
  if (!course) return null;
  const p = pct(course.done, course.total);
  return (
    <Link className="group relative isolate block overflow-hidden rounded-3xl bg-ink p-5 text-white shadow-md" href={"/learn/courses?resume=" + encodeURIComponent(course.id)}>
      <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
      <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">Continue learning</p>
      <p className="mt-1 text-lg font-black">{course.title}</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-brass-soft" style={{ width: `${p}%` }} /></div>
      <p className="mt-2 flex items-center justify-between text-xs text-slate-300">{p}% complete <span className="inline-flex items-center gap-1 font-extrabold text-white">Resume <ArrowRight aria-hidden className="size-3.5 transition-transform group-hover:translate-x-0.5" /></span></p>
    </Link>
  );
}

/** `guest`: the server saw no session, so the shop front is drawn at once. `children` follows it for guests only. */
export default function Courses({ guest = false, children }: { guest?: boolean; children?: ReactNode }) {
  const [list, setList] = useState<Course[]>([]),
    [course, setCourse] = useState<Course>(),
    [rows, setRows] = useState<Activity[]>([]),
    [idx, index] = useState(-1),
    [content, show] = useState<Content>(),
    [busy, wait] = useState(!guest),
    [err, error] = useState(guest ? "login" : ""),
    [drawer, toggle] = useState(false);
  const current = rows[idx];
  const params = useSearchParams();
  // The last address this page has acted on, so each one is handled once.
  const seen = useRef("");
  const visit = useCallback((course?: string, at?: string, replace = false) => {
    const to = address(course, at);
    if (location.pathname + location.search !== to) window.history[replace ? "replaceState" : "pushState"](null, "", to);
    seen.current = location.search;
  }, []);
  const failed = useCallback((e: Error) => {
    error(
      e.message === "401"
        ? "login"
        : e.message === "403"
          ? "Your access to this course has ended. Renew it from the course page."
          : "Couldn’t sync. Check your connection and try again.",
    );
    wait(false);
  }, []);
  const select = useCallback(
    async (c: Course, resume = false, lesson?: string | null, at?: string | null, replace = false) => {
      wait(true);
      error("");
      try {
        const items = await api<Activity[]>("outline", c.id);
        setRows(items);
        setCourse(c);
        index(-1);
        show(undefined);
        let i = at ? items.findIndex((r) => r.id === at) : -1;
        if (i < 0 && resume) {
          const target = c.done === 0 ? items[0]?.id : c.resume;
          if (lesson) i = findLesson(items, lesson);
          if (i < 0) {
            // Where they left off; if that step is finished, the next one still to do.
            i = items.findIndex((r) => r.id === target);
            const todo = items.findIndex((r, n) => n > i && !r.complete);
            if (items[i]?.complete && todo >= 0) i = todo;
          }
        }
        if (i >= 0) {
          show(await api<Content>("open", c.id, items[i].id));
          index(i);
        }
        visit(c.id, items[i]?.id, replace);
        window.scrollTo(0, 0);
        wait(false);
      } catch (e) {
        failed(e as Error);
      }
    },
    [failed, visit],
  );
  useEffect(() => {
    let live = true;
    seen.current = location.search;
    api<Course[]>("list")
      .then((all) => {
        if (!live) return;
        const items = onePerSubject(all);
        // ?resume takes a stored course id or a subject, so links never depend on which path is kept.
        const query = new URLSearchParams(location.search), here = query.get("course"), want = here ?? query.get("resume");
        const sku = want && (courseForId(want)?.sku ?? want);
        const c = items.find((x) => x.id === want) ?? items.find((x) => courseForId(x.id)?.sku === sku);
        // The list waits until the lesson is open, so the shop never flashes past first.
        if (c) void select(c, !here, query.get("lesson"), query.get("at"), true).then(() => live && setList(items));
        else {
          setList(items);
          error("");
          wait(false);
        }
      })
      // A signed-out visitor already has the page. Search engines may not call /api, and must not see an error.
      .catch((e: Error) => { if (!guest) failed(e); });
    return () => {
      live = false;
    };
  }, [failed, select, guest]);

  async function open(i: number, moved = false) {
    if (!course || busy || !rows[i]) return;
    wait(true);
    error("");
    try {
      const data = await api<Content>("open", course.id, rows[i].id);
      // From the outline, Back returns to it. Between steps the address is replaced, so Back never replays a lesson step by step.
      if (!moved) visit(course.id, rows[i].id, idx >= 0);
      show(data);
      index(i);
      toggle(false);
      window.scrollTo(0, 0);
      wait(false);
    } catch (e) {
      failed(e as Error);
    }
  }
  function mark(id: string) {
    setRows((old) => old.map((r) => (r.id === id ? { ...r, complete: true } : r)));
  }
  function outlineOnly() {
    index(-1);
    show(undefined);
    toggle(false);
    window.scrollTo(0, 0);
  }
  // The browser's Back and Forward buttons, and the Learn tab while a lesson is open.
  const travel = useRef(() => {});
  useEffect(() => {
    travel.current = () => {
      if (location.pathname !== "/learn/courses" || location.search === seen.current) return;
      seen.current = location.search;
      const query = new URLSearchParams(location.search), id = query.get("course"), at = query.get("at");
      if (!id) return void backToLearn(true);
      if (course?.id !== id) {
        const c = list.find((x) => x.id === id);
        return void (c ? select(c, false, null, at, true) : backToLearn(true));
      }
      const i = at ? rows.findIndex((r) => r.id === at) : -1;
      if (i < 0) outlineOnly();
      else if (i !== idx) void open(i, true);
    };
  });
  useEffect(() => {
    if (!busy) travel.current();
  }, [params, busy]);
  async function backToLearn(moved = false) {
    if (busy && !moved) return;
    if (!moved) visit();
    wait(true);
    try {
      setList(onePerSubject(await api<Course[]>("list")));
      setCourse(undefined);
      index(-1);
      show(undefined);
      toggle(false);
      error("");
      wait(false);
    } catch (e) {
      failed(e as Error);
    }
  }

  const done = rows.filter((r) => r.complete).length;
  const progress = pct(done, rows.length);
  const modules = [...new Set(rows.map((r) => r.module))];
  const nextUp = rows.findIndex((r) => !r.complete);

  const outline = (
    <nav aria-label="Course contents" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 p-4">
        <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">Course contents</p>
        <div className="mt-2 flex items-center gap-3">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-brass transition-all" style={{ width: `${progress}%` }} /></div>
          <span className="text-xs font-black tabular-nums text-ink">{progress}%</span>
        </div>
      </div>
      <div className="max-h-[70vh] overflow-y-auto">
        {modules.map((m) => {
          const group = rows.filter((r) => r.module === m);
          const gDone = group.filter((r) => r.complete).length;
          return (
            <details key={m} open={current ? current.module === m : m === rows[Math.max(nextUp, 0)]?.module} className="group border-b border-slate-100 last:border-0">
              <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 hover:bg-field">
                <span className={`grid size-7 shrink-0 place-items-center rounded-lg font-mono text-[11px] font-black ${gDone === group.length ? "bg-emerald-600 text-white" : "bg-ink text-brass-soft"}`}>
                  {gDone === group.length ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : moduleNo(m) ?? "•"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-extrabold text-ink">{moduleName(m)}</span>
                  <span className="text-[11px] text-slate-500">{gDone}/{group.length} done</span>
                </span>
                <ChevronDown aria-hidden className="size-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
              </summary>
              <ul className="pb-2">
                {rows.map((r, i) => {
                  if (r.module !== m) return null;
                  const K = KIND[r.kind];
                  const active = idx === i;
                  const header = rows[i - 1]?.lesson !== r.lesson && r.kind !== "assessment";
                  return (
                    <li key={r.id}>
                      {header && <p className="px-4 pb-1 pt-2 text-xs font-bold text-slate-700">{r.lesson}</p>}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => open(i)}
                        aria-current={active ? "step" : undefined}
                        className={`flex w-full items-center gap-2.5 py-2 pl-6 pr-4 text-left text-[13px] transition ${active ? "bg-blue-50 font-bold text-ink shadow-[inset_3px_0_0_#285ff2]" : "text-slate-700 hover:bg-field"}`}
                      >
                        {r.complete ? <span className="grid size-4 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"><Check aria-hidden className="size-2.5" strokeWidth={4} /></span> : <K.icon aria-hidden className="size-4 shrink-0 text-slate-400" />}
                        <span className="min-w-0 flex-1 truncate">{r.kind === "assessment" ? r.lesson : K.label}</span>
                        {r.kind === "video" && r.duration ? <span className="shrink-0 text-[11px] tabular-nums text-slate-400">{mmss(r.duration)}</span> : r.kind === "assessment" ? <span className="shrink-0 rounded bg-brass-soft/30 px-1.5 text-[10px] font-bold text-ink">Graded</span> : null}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </nav>
  );

  return (
    <main className="dp-learn mx-auto max-w-6xl space-y-5 p-4 pb-28 text-slate-900 sm:p-6">
      {busy && !course && !list.length && <div role="status" className="h-1 w-full animate-pulse rounded-full bg-slate-200" aria-label="Loading" />}
      {err && err !== "login" && <p role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">{err}</p>}
      {!course ? (
        (!busy || list.length > 0) && <LearnHub list={list} guest={err === "login"} onResume={(c) => select(c, true)}>{err === "login" && children}</LearnHub>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => backToLearn()} className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-ink"><ArrowLeft aria-hidden className="size-4" /> Learn</button>
            {current && (
              <button type="button" className={ghost + " lg:hidden"} onClick={() => toggle(!drawer)}>
                {drawer ? <X aria-hidden className="size-4" /> : <PanelLeft aria-hidden className="size-4" />} {drawer ? "Close" : "Contents"} · {progress}%
              </button>
            )}
          </div>
          {!current || !content ? (
            <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
              <section className="relative isolate overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-md sm:p-8">
                <div aria-hidden className="dp-blueprint dp-fade-mask absolute inset-0 -z-10" />
                <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-brass-soft">{progress === 100 ? "Course complete" : "Your course"}</p>
                <h1 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">{course.title}</h1>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-brass-soft" style={{ width: `${progress}%` }} /></div>
                <p className="mt-2 text-sm text-slate-300">{done} of {rows.length} steps complete · {modules.length} modules</p>
                {progress === 100 ? (
                  <p className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500/15 px-4 py-3 font-extrabold text-emerald-200"><Trophy aria-hidden className="size-5" /> Every lesson, quiz and test done. Keep revising with PYQ Drill.</p>
                ) : (
                  <button type="button" disabled={busy || nextUp < 0} onClick={() => open(nextUp)} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-brass-soft px-5 text-left font-extrabold text-ink hover:bg-brass">
                    {done ? "Continue" : "Start the course"}: {rows[nextUp]?.lesson} <ArrowRight aria-hidden className="size-4 shrink-0" />
                  </button>
                )}
              </section>
              {outline}
            </div>
          ) : (
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              <div className={(drawer ? "" : "hidden ") + "lg:order-last lg:block lg:sticky lg:top-20 lg:self-start"}>{outline}</div>
              <section className="dp-lesson min-w-0 space-y-4" key={current.id}>
                <div>
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[.2em] text-slate-500">
                    Module {moduleNo(current.module) ?? ""} · {moduleName(current.module)}
                  </p>
                  <h1 className="mt-1 text-2xl font-black tracking-tight text-ink sm:text-3xl">{current.lesson}</h1>
                  <KindLine row={current} />
                </div>
                <ActivityView
                  course={course.id}
                  row={current}
                  data={content}
                  mark={mark}
                  next={() => {
                    if (idx + 1 < rows.length) void open(idx + 1);
                    else {
                      visit(course.id, undefined, true);
                      outlineOnly();
                    }
                  }}
                  previous={() => open(idx - 1)}
                  revise={(() => {
                    const r = rows.findIndex((x) => x.lesson === current.lesson && x.kind === "reading");
                    return r >= 0 && r !== idx ? () => open(r) : undefined;
                  })()}
                  first={idx === 0}
                  nextLabel={rows[idx + 1] ? (rows[idx + 1].kind === "assessment" || rows[idx + 1].lesson !== current.lesson ? rows[idx + 1].lesson : KIND[rows[idx + 1].kind].label) : "Course overview"}
                  busy={busy}
                />
              </section>
            </div>
          )}
        </>
      )}
      {err === "login" && course && <p role="alert"><Link className="font-bold text-blue-700 underline" href={authUrl("/auth/login", "/learn/courses")}>Sign in again to keep your progress</Link></p>}
    </main>
  );
}

function KindLine({ row }: { row: Activity }) {
  const K = KIND[row.kind];
  return (
    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600">
      <K.icon aria-hidden className="size-4" />
      {K.label}
      {row.complete && <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-700 ring-1 ring-emerald-200"><Check aria-hidden className="size-3" strokeWidth={3} /> Completed</span>}
    </p>
  );
}

type Props = {
  course: string;
  row: Activity;
  data: Content;
  mark: (id: string) => void;
  next: () => void;
  previous: () => void;
  revise?: () => void;
  first: boolean;
  nextLabel: string;
  busy: boolean;
};
function ActivityView({ course, row, data, mark, next, previous, revise, first, nextLabel, busy }: Props) {
  // Unsent answers come first: they are a retake that was interrupted.
  const [draft] = useState(() => readDraft(course, row.id, data.questions.length)),
    [answers, pick] = useState<number[]>(draft.length ? draft : (data.previous?.answers ?? [])),
    [result, set] = useState<Result | undefined>(draft.length ? undefined : (data.previous ?? undefined)),
    [waiting, wait] = useState(false),
    [warning, warn] = useState(false),
    // Back to the first question still open, or the last one if all are answered.
    [q, select] = useState(() => {
      const todo = data.questions.findIndex((_, i) => answers[i] === undefined);
      return todo < 0 ? Math.max(0, data.questions.length - 1) : todo;
    }),
    [zoom, enlarge] = useState(false);
  const request = useRef("");
  const quiz = row.kind === "assessment" || row.kind === "quiz",
    question = data.questions[q];
  async function proceed() {
    if (waiting || busy) return;
    if (row.kind === "video" || result) {
      next();
      return;
    }
    if (quiz && q < data.questions.length - 1) {
      select(q + 1);
      return;
    }
    wait(true);
    warn(false);
    try {
      request.current ||= crypto.randomUUID();
      const res = await api<Result>(quiz ? "submit" : "read", course, row.id, quiz ? { answers, request: request.current } : {});
      if (res.complete) mark(row.id);
      if (quiz) {
        writeDraft(course, row.id);
        set(res);
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else next();
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  const total = data.questions.length;
  return (
    <>
      {row.kind === "video" && <Player course={course} row={row} data={data} mark={mark} />}
      {row.kind === "reading" && (
        <div className="space-y-4">
          {/* The sheets are A4 pages, too small to read across a phone. */}
          <button type="button" className={ghost + " sm:hidden"} aria-pressed={zoom} onClick={() => enlarge(!zoom)}>
            {zoom ? <Minimize2 aria-hidden className="size-4" /> : <Maximize2 aria-hidden className="size-4" />} {zoom ? "Fit to screen" : "Bigger text (slide to read)"}
          </button>
          {data.assets.map((src, i) => (
            <figure key={src} className={`rounded-2xl border border-slate-200 bg-white shadow-sm ${zoom ? "overflow-x-auto" : "overflow-hidden"}`}>
              <img className={zoom ? "w-[190%] max-w-none sm:w-full" : "w-full"} src={src} alt={`${row.lesson} revision sheet, page ${i + 1}`} loading={i ? "lazy" : "eager"} />
              <figcaption className="border-t border-slate-100 px-4 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">Page {i + 1} of {data.assets.length}</figcaption>
            </figure>
          ))}
        </div>
      )}
      {quiz &&
        (result ? (
          <article className="space-y-4">
            <div className={`flex flex-wrap items-center gap-5 rounded-3xl p-5 sm:p-6 ${result.complete ? "bg-emerald-50 ring-1 ring-emerald-200" : "bg-amber-50 ring-1 ring-amber-200"}`}>
              <span className="relative grid size-20 shrink-0 place-items-center">
                <svg viewBox="0 0 36 36" className="absolute inset-0 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#fff" strokeWidth="3.5" />
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke={result.complete ? "#059669" : "#d97706"} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={`${(result.score / Math.max(answers.length, 1)) * 97.4} 97.4`} />
                </svg>
                <span className="text-lg font-black tabular-nums text-ink">{Math.round((result.score * 100) / Math.max(answers.length, 1))}%</span>
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xl font-black text-ink">{result.score} of {answers.length} correct</p>
                <p className="text-sm text-slate-700">{result.complete ? (row.kind === "assessment" ? "Module test passed." : "Quiz complete. Review the explanations below.") : "We suggest revising the sheet and retaking it, but you can carry on and come back any time."}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!result.complete && revise && (
                  <button type="button" className={ghost} onClick={revise}><FileText aria-hidden className="size-4" /> Revise the sheet</button>
                )}
                <button type="button" className={ghost} onClick={() => { request.current = ""; writeDraft(course, row.id); pick([]); select(0); set(undefined); }}>
                  <RotateCcw aria-hidden className="size-4" /> Retake
                </button>
              </div>
            </div>
            <ol className="space-y-3">
              {result.review.map((r, i) => {
                const right = answers[i] === r.correct;
                return (
                  <li key={i} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
                    <p className="flex gap-2 font-bold text-ink"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-white ${right ? "bg-emerald-600" : "bg-rose-600"}`}>{right ? <Check aria-hidden className="size-3" strokeWidth={4} /> : <X aria-hidden className="size-3" strokeWidth={4} />}</span><span className="whitespace-pre-line">{i + 1}. {quizText(data.questions[i]?.stem ?? "")}</span></p>
                    <div className="mt-3 grid gap-1.5 text-sm">
                      {!right && <p className="rounded-lg bg-rose-50 px-3 py-2 text-rose-900">Your answer: {quizText(data.questions[i]?.options[answers[i]] ?? "Not answered")}</p>}
                      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-900">Correct: {quizText(data.questions[i]?.options[r.correct] ?? "")}</p>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-slate-700">{quizText(r.explanation)}</p>
                  </li>
                );
              })}
            </ol>
          </article>
        ) : question ? (
          <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-slate-500">Question {q + 1} of {total}</p>
              {row.kind === "assessment" && <span className="rounded-full bg-brass-soft/30 px-2.5 py-0.5 text-[11px] font-bold text-ink">Graded</span>}
            </div>
            <div className="mt-2 flex gap-1">{data.questions.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${i === q ? "bg-ink" : answers[i] !== undefined ? "bg-brass" : "bg-slate-200"}`} />)}</div>
            <h2 className="mt-4 whitespace-pre-line text-lg font-bold leading-snug text-ink">{quizText(question.stem)}</h2>
            <div className="mt-4 grid gap-2">
              {question.options.map((o, i) => {
                const on = answers[q] === i;
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={waiting}
                    aria-pressed={on}
                    className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${on ? "border-ink bg-ink text-white" : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"}`}
                    onClick={() => { const copy = answers.slice(); copy[q] = i; pick(copy); writeDraft(course, row.id, copy); request.current = ""; }}
                  >
                    <span className={`grid size-7 shrink-0 place-items-center rounded-lg font-mono text-xs font-black ${on ? "bg-brass-soft text-ink" : "bg-field text-slate-600"}`}>{"ABCD"[i]}</span>
                    {quizText(o)}
                  </button>
                );
              })}
            </div>
            {q > 0 && <button type="button" className="mt-3 text-sm font-bold text-slate-600 hover:text-ink" disabled={waiting} onClick={() => select(q - 1)}>← Previous question</button>}
          </article>
        ) : (
          <p className="rounded-2xl bg-white p-4 text-sm text-slate-600">Questions are unavailable. Reopen this activity.</p>
        ))}
      {warning && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Couldn’t save. Try again before you leave.</p>}
      <div className="sticky bottom-[calc(4.25rem+env(safe-area-inset-bottom))] z-10 -mx-4 flex justify-between gap-2 border-t border-slate-200 bg-white/95 p-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border lg:bottom-3">
        <button type="button" aria-label="Previous step" disabled={first || waiting || busy} className={ghost} onClick={previous}>
          <ArrowLeft aria-hidden className="size-4" /> <span className="hidden sm:inline">Previous</span>
        </button>
        <button type="button" className={primary + " min-w-0 flex-1 sm:flex-none"} onClick={proceed} disabled={busy || waiting || (quiz && !result && answers[q] === undefined)}>
          <span className="truncate">
            {waiting ? "Saving…" : quiz && !result ? (q === total - 1 ? "Submit answers" : "Next question") : row.kind === "reading" ? "Mark as revised, continue" : result && !result.complete ? `Continue anyway: ${nextLabel}` : `Next: ${nextLabel}`}
          </span>
          <ArrowRight aria-hidden className="size-4 shrink-0" />
        </button>
      </div>
    </>
  );
}

function Player({ course, row, data, mark }: Pick<Props, "course" | "row" | "data" | "mark">) {
  const ref = useRef<HTMLVideoElement>(null),
    box = useRef<HTMLDivElement>(null),
    tap = useRef(-1000),
    single = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    [playing, play] = useState(false),
    [time, seek] = useState(0),
    [full, expand] = useState(false),
    [failure, warn] = useState(""),
    [length, setLength] = useState(row.duration ?? 0),
    [rate, setRate] = useState(1),
    [ready, enable] = useState(false);
  const notify = useRef(mark);
  useEffect(() => {
    notify.current = mark;
  }, [mark]);
  useEffect(() => {
    const video = ref.current!;
    const ticks = new Set<number>();
    const duration = row.duration ?? 0;
    let pending = false,
      disposed = false,
      previous = -1;
    function sample() {
      const t = video.currentTime;
      if (!video.seeking && !video.paused && previous >= 0 && t > previous && t - previous < 1.25) {
        for (let i = Math.floor(previous); i <= Math.floor(t); i++) ticks.add(i);
      }
      previous = t;
      seek(t);
    }
    function reset() {
      previous = -1;
    }
    async function flush() {
      if (!course || !video.duration || pending) return;
      pending = true;
      try {
        do {
          const batch = [...ticks].slice(0, 30);
          const res = await api<Result>("watch", course, row.id, {
            position: Math.min(duration, Math.floor(video.currentTime)),
            ticks: batch,
          });
          batch.forEach((i) => ticks.delete(i));
          if (!disposed) {
            if (res.complete) notify.current(row.id);
            warn("");
          }
        } while (ticks.size);
      } catch {
        if (!disposed) warn("Progress couldn’t sync. Retrying…");
      } finally {
        pending = false;
      }
    }
    const timer = setInterval(() => {
      if (!video.paused || ticks.size) void flush();
    }, 5000);
    video.addEventListener("seeking", reset);
    video.addEventListener("timeupdate", sample);
    video.addEventListener("pause", flush);
    window.addEventListener("pagehide", flush);
    return () => {
      disposed = true;
      clearInterval(timer);
      video.removeEventListener("pause", flush);
      video.removeEventListener("seeking", reset);
      video.removeEventListener("timeupdate", sample);
      window.removeEventListener("pagehide", flush);
      void flush();
    };
  }, [course, row.id, row.duration]);
  // The phone's Back button and Esc leave full screen without our button.
  useEffect(() => {
    const left = () => { if (!document.fullscreenElement) expand(false); };
    document.addEventListener("fullscreenchange", left);
    return () => document.removeEventListener("fullscreenchange", left);
  }, []);
  function screenful(on: boolean) {
    expand(on);
    if (!on) {
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
      return;
    }
    // Android turns the picture sideways. iPhones can't do either, so there the player fills the page and the learner turns the phone.
    const turn = screen.orientation as ScreenOrientation & { lock?: (to: string) => Promise<void> };
    void box.current?.requestFullscreen?.().then(() => turn.lock?.("landscape")).catch(() => {});
  }
  function jump(d: number) {
    const v = ref.current!;
    if (v.duration) v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + d));
  }
  function toggle() {
    // Never waits for the video's details: some phones only fetch them on the first play.
    const v = ref.current!;
    if (v.paused) void v.play().catch(() => warn("Tap play to try again."));
    else v.pause();
  }
  const watched = length ? Math.min(100, (time / length) * 100) : 0;
  const iconBtn = "grid size-9 place-items-center rounded-lg hover:bg-white/15 disabled:opacity-50";
  return (
    <div ref={box} className={full ? "fixed inset-0 z-[100] flex flex-col justify-center bg-black p-2" : "space-y-2"}>
      <div className={`overflow-hidden bg-black ${full ? "flex min-h-0 flex-1 flex-col" : "rounded-2xl shadow-lg ring-1 ring-slate-900/10"}`}>
        <div className={`relative ${full ? "min-h-0 flex-1" : "aspect-video"}`}>
          <video
            ref={ref}
            className="pointer-events-none h-full w-full"
            // The time makes iPhones draw the first picture instead of a black box.
            src={data.assets[0] + "#t=0.1"}
            playsInline
            preload="metadata"
            disablePictureInPicture
            controlsList="nodownload"
            onLoadedMetadata={(e) => {
              const d = row.duration ?? 0;
              if (data.position > 0 && data.position < d) e.currentTarget.currentTime = data.position;
              setLength(Math.ceil(e.currentTarget.duration));
              enable(true);
            }}
            onPlay={() => play(true)}
            onPause={() => play(false)}
            onError={() => warn("Video unavailable. Reopen the lesson to refresh access.")}
          />
          <div
            className="absolute inset-0 touch-manipulation select-none"
            onContextMenu={(e) => e.preventDefault()}
            onPointerUp={(e) => {
              if (e.button !== 0) return;
              const left = e.clientX - e.currentTarget.getBoundingClientRect().left < e.currentTarget.clientWidth / 2;
              if (e.timeStamp - tap.current < 350) {
                clearTimeout(single.current);
                jump(left ? -5 : 5);
              } else single.current = setTimeout(toggle, 300);
              tap.current = e.timeStamp;
            }}
          />
          {!playing && (
            <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-xl ring-8 ring-white/20">
              <Play className="ml-1 size-7 fill-current" />
            </span>
          )}
        </div>
        {/* Under the picture, never over it: the lessons have their subtitles along the bottom edge. */}
        <div className="shrink-0 bg-ink px-3 pb-1.5 pt-1 text-white">
          <input className="h-1 w-full cursor-pointer accent-[#e3c766]" type="range" min={0} max={length || 1} value={Math.floor(time)} aria-label="Seek" onChange={(e) => (ref.current!.currentTime = Number(e.target.value))} />
          <div className="mt-1 flex items-center gap-1">
            <button type="button" aria-label={playing ? "Pause" : "Play"} onClick={toggle} className={iconBtn}>{playing ? <Pause className="size-5 fill-current" /> : <Play className="size-5 fill-current" />}</button>
            <button type="button" aria-label="Back 5 seconds" disabled={!ready} onClick={() => jump(-5)} className={iconBtn}><Rewind className="size-4" /></button>
            <button type="button" aria-label="Forward 5 seconds" disabled={!ready} onClick={() => jump(5)} className={iconBtn}><FastForward className="size-4" /></button>
            <span className="ml-1 font-mono text-xs tabular-nums text-white/85">{mmss(time)} / {mmss(length)}</span>
            <span className="flex-1" />
            <button
              type="button"
              aria-label={`Playback speed ${rate}×`}
              onClick={() => { const speeds = [1, 1.25, 1.5, 2, 0.75]; const n = speeds[(speeds.indexOf(rate) + 1) % speeds.length]; setRate(n); ref.current!.playbackRate = n; }}
              className="h-8 rounded-lg px-2 font-mono text-xs font-bold hover:bg-white/15"
            >
              {rate}×
            </button>
            <button type="button" aria-label={full ? "Exit full screen" : "Full screen"} onClick={() => screenful(!full)} className={iconBtn}>{full ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}</button>
          </div>
        </div>
      </div>
      {!full && (
        <div className="flex items-center justify-between gap-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-200"><span className="block h-full rounded-full bg-brass" style={{ width: `${watched}%` }} /></span>
            {!course ? "Free preview" : row.complete ? "Completed" : "Watch 90% to complete"}
          </span>
          <span className="hidden sm:inline">Double-tap either side to skip 5 seconds</span>
        </div>
      )}
      {failure && <p role="alert" className="text-sm text-amber-800">{failure}</p>}
    </div>
  );
}

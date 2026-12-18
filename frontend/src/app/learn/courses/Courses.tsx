"use client";
import Catalogue from "./Catalogue";
import Link from "next/link";
import { useState, useRef, useEffect, useCallback } from "react";
import { authUrl } from "@/lib/auth-redirect";
type Course = {
  id: string;
  title: string;
  done: number;
  total: number;
  resume: string;
};
type Activity = {
  id: string;
  module: string;
  lesson: string;
  kind: "video" | "reading" | "quiz" | "assessment";
  complete: boolean;
  duration: number;
};
type Content = {
  previous?: Result & { answers: number[] };
  position: number;
  assets: string[];
  questions: { stem: string; options: string[] }[];
};
type Result = {
  complete: boolean;
  score: number;
  review: { correct: number; explanation: string }[];
};
const btn =
  "rounded-xl bg-emerald-800 px-4 py-3 text-sm font-semibold text-white disabled:opacity-40";
const ghost =
  "rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-40";
async function api<T>(
  action: string,
  course?: string,
  id?: string,
  data?: unknown,
): Promise<T> {
  const r = await fetch("/api/learn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, course, id, data }),
    keepalive: action === "watch",
  });
  if (!r.ok) throw Error(String(r.status));
  return r.json();
}
export function ResumeCard() {
  const [course, set] = useState<Course>();
  useEffect(() => {
    api<Course[]>("list")
      .then((list) => set(list.find((c) => c.done < c.total)))
      .catch(() => {});
  }, []);
  return course ? (
    <Link
      className="block rounded-2xl bg-slate-900 p-5 text-white"
      href={"/learn/courses?resume=" + encodeURIComponent(course.id)}
    >
      Continue learning · {course.title} · {pct(course.done, course.total)}% →
    </Link>
  ) : null;
}
function pct(done: number, total: number) {
  return done === total ? 100 : Math.min(99, Math.round((done * 100) / total));
}
export default function Courses() {
  const [list, setList] = useState<Course[]>([]),
    [course, setCourse] = useState<Course>(),
    [rows, setRows] = useState<Activity[]>([]),
    [idx, index] = useState(-1),
    [content, show] = useState<Content>(),
    [busy, wait] = useState(true),
    [err, error] = useState(""),
    [drawer, toggle] = useState(false);
  const current = rows[idx];
  const failed = useCallback((e: Error) => {
    error(
      e.message === "401"
        ? "login"
        : e.message === "403"
          ? "Access expired. Return to your courses."
          : "Could not sync. Check your connection and retry.",
    );
    wait(false);
  }, []);
  const select = useCallback(
    async (c: Course, resume = false) => {
      wait(true);
      error("");
      try {
        const items = await api<Activity[]>("outline", c.id);
        setRows(items);
        setCourse(c);
        index(-1);
        show(undefined);
        if (resume) {
          const i = items.findIndex((r) => r.id === c.resume);
          if (i >= 0) {
            show(await api<Content>("open", c.id, c.resume));
            index(i);
          }
        }
        wait(false);
      } catch (e) {
        failed(e as Error);
      }
    },
    [failed],
  );
  useEffect(() => {
    let live = true;
    api<Course[]>("list")
      .then((items) => {
        if (!live) return;
        setList(items);
        const c = items.find(
          (x) => x.id === new URLSearchParams(location.search).get("resume"),
        );
        if (c) void select(c, true);
        else wait(false);
      })
      .catch(failed);
    return () => {
      live = false;
    };
  }, [failed, select]);
  async function open(i: number) {
    if (!course || busy) return;
    wait(true);
    error("");
    try {
      const data = await api<Content>("open", course.id, rows[i].id);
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
    setRows((old) =>
      old.map((r) => (r.id === id ? { ...r, complete: true } : r)),
    );
  }
  const done = rows.filter((r) => r.complete).length;
  const progress = pct(done, rows.length);
  const outline = (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-xl font-bold">
        {course?.title} · {progress}%
      </h2>
      <progress
        className="w-full accent-emerald-700"
        value={progress}
        max={100}
        aria-label="Course completion"
      />
      {[...new Set(rows.map((r) => r.module))].map((m) => {
        const group = rows.filter((r) => r.module === m);
        return (
          <details key={m} open={!current || current.module === m}>
            <summary className="cursor-pointer py-3 font-bold">
              {m} · {pct(group.filter((r) => r.complete).length, group.length)}%
            </summary>
            {rows.map((r, i) =>
              r.module === m ? (
                <div key={r.id}>
                  {rows[i - 1]?.lesson !== r.lesson && (
                    <h3 className="pt-3 font-semibold">{r.lesson}</h3>
                  )}
                  <button
                    className={
                      "w-full rounded-lg p-2 text-left capitalize " +
                      (idx === i ? "bg-emerald-50 text-emerald-900" : "")
                    }
                    disabled={busy}
                    onClick={() => open(i)}
                  >
                    {r.complete ? "✓" : "○"} {r.kind}
                  </button>
                </div>
              ) : null,
            )}
          </details>
        );
      })}
    </div>
  );
  return (
    <main className="mx-auto max-w-6xl space-y-5 p-4 pb-28 text-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link href="/dashboard">← Command Centre</Link>
        {course && (
          <button
            onClick={async () => {
              if (busy) return;
              wait(true);
              try {
                setList(await api<Course[]>("list"));
                setCourse(undefined);
                index(-1);
                show(undefined);
                toggle(false);
                error("");
                wait(false);
              } catch (e) {
                failed(e as Error);
              }
            }}
          >
            My courses
          </button>
        )}
        {current && (
          <button
            className={ghost + " lg:hidden"}
            onClick={() => toggle(!drawer)}
          >
            {drawer ? "Close" : "Contents"} · {progress}%
          </button>
        )}
      </div>
      {busy && <p role="status">Syncing…</p>}
      {err && (
        <p role="alert">
          {err === "login" ? (
            <Link href={authUrl("/auth/login", "/learn/courses")}>
              Sign in to see your courses →
            </Link>
          ) : (
            err
          )}
        </p>
      )}
      {!course ? (
        <>
          <h1 className="text-3xl font-bold">My courses</h1>
          {!busy && !err && !list.length && (
            <p>Choose a course below to get started.</p>
          )}
          {list.map((c) => (
            <article
              key={c.id}
              className="space-y-4 rounded-2xl bg-slate-900 p-6 text-white"
            >
              <h2 className="text-2xl font-bold">
                {c.title} · {pct(c.done, c.total)}%
              </h2>
              <button
                disabled={busy}
                className={btn}
                onClick={() => select(c, true)}
              >
                Start or resume →
              </button>{" "}
              <button
                className={ghost}
                disabled={busy}
                onClick={() => select(c)}
              >
                Course outline
              </button>
            </article>
          ))}
          {!busy && (!err || err === "login") && (
            <Catalogue
              guest={err === "login"}
              ids={list.map((c) => c.id)}
              player={(url) => (
                <Player
                  key={url}
                  course=""
                  row={{
                    id: "sample",
                    lesson: "Free preview",
                    kind: "video",
                    module: "",
                    complete: false,
                    duration: 0,
                  }}
                  data={{ position: 0, assets: [url], questions: [] }}
                  mark={() => {}}
                />
              )}
            />
          )}
        </>
      ) : !current || !content ? (
        <>
          {progress === 100 && (
            <h1 className="text-2xl font-bold">✓ Course completed</h1>
          )}
          {outline}
        </>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_310px]">
          <div className={(drawer ? "" : "hidden ") + "lg:order-last lg:block"}>
            {outline}
          </div>
          <section className="min-w-0 space-y-4" key={current.id}>
            <p className="uppercase tracking-wide text-emerald-800">
              {current.module} · {current.kind}
            </p>
            <h1 className="text-2xl font-bold">{current.lesson}</h1>
            <ActivityView
              course={course.id}
              row={current}
              data={content}
              mark={mark}
              next={() => {
                if (idx + 1 < rows.length) void open(idx + 1);
                else {
                  index(-1);
                  show(undefined);
                  window.scrollTo(0, 0);
                }
              }}
              previous={() => open(idx - 1)}
              first={idx === 0}
              last={idx === rows.length - 1}
              busy={busy}
            />
          </section>
        </div>
      )}
    </main>
  );
}
type Props = {
  course: string;
  row: Activity;
  data: Content;
  mark: (id: string) => void;
  next: () => void;
  previous: () => void;
  first: boolean;
  last: boolean;
  busy: boolean;
};
function ActivityView({
  course,
  row,
  data,
  mark,
  next,
  previous,
  first,
  last,
  busy,
}: Props) {
  const [answers, pick] = useState<number[]>(data.previous?.answers ?? []),
    [result, set] = useState<Result | undefined>(data.previous ?? undefined),
    [waiting, wait] = useState(false),
    [warning, warn] = useState(false),
    [q, select] = useState(0);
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
      const res = await api<Result>(
        quiz ? "submit" : "read",
        course,
        row.id,
        quiz ? { answers, request: request.current } : {},
      );
      if (res.complete) mark(row.id);
      if (quiz) set(res);
      else next();
    } catch {
      warn(true);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {row.kind === "video" && (
        <Player course={course} row={row} data={data} mark={mark} />
      )}
      {row.kind === "reading" &&
        data.assets.map((src, i) => (
          <picture key={src}>
            <img
              className="w-full"
              src={src}
              alt={row.lesson + " · page " + (i + 1)}
            />
          </picture>
        ))}
      {quiz &&
        (result ? (
          <article className="space-y-4">
            <h2 className="text-xl font-bold">
              {result.score} / {answers.length} ·{" "}
              {result.complete ? "Completed" : "Retry to reach 70%"}
            </h2>
            <button
              className={ghost}
              onClick={() => {
                request.current = "";
                pick([]);
                select(0);
                set(undefined);
              }}
            >
              Retake
            </button>
            {result.review.map((r, i) => (
              <div key={i} className="rounded-xl bg-white p-4">
                <b>
                  {answers[i] === r.correct ? "✓" : "✗"}{" "}
                  {data.questions[i].stem}
                </b>
                <p>Your answer · {data.questions[i].options[answers[i]]}</p>
                <p>Correct · {data.questions[i].options[r.correct]}</p>
                <p>{r.explanation}</p>
              </div>
            ))}
          </article>
        ) : question ? (
          <article className="space-y-3">
            <p>
              Question {q + 1} of {data.questions.length}
            </p>
            <h2 className="font-bold">{question.stem}</h2>
            {question.options.map((o, i) => (
              <button
                key={i}
                disabled={waiting}
                aria-pressed={answers[q] === i}
                className={
                  ghost +
                  " w-full text-left " +
                  (answers[q] === i ? "bg-emerald-100" : "bg-white")
                }
                onClick={() => {
                  const copy = answers.slice();
                  copy[q] = i;
                  pick(copy);
                  request.current = "";
                }}
              >
                {o}
              </button>
            ))}
            {q > 0 && (
              <button disabled={waiting} onClick={() => select(q - 1)}>
                ← Previous question
              </button>
            )}
          </article>
        ) : (
          <p>Questions unavailable.</p>
        ))}
      {warning && <p role="alert">Save failed. Retry before leaving.</p>}
      <div className="sticky bottom-0 flex justify-between gap-2 bg-white p-3">
        <button
          disabled={first || waiting || busy}
          className={ghost}
          onClick={previous}
        >
          ← Previous
        </button>
        <button
          className={btn}
          onClick={proceed}
          disabled={
            busy || waiting || (quiz && !result && answers[q] === undefined)
          }
        >
          {waiting
            ? "Saving…"
            : quiz && !result
              ? q === data.questions.length - 1
                ? "Submit quiz"
                : "Next question →"
              : row.kind === "reading"
                ? "Mark read & continue →"
                : last
                  ? "Course outline →"
                  : "Next activity →"}
        </button>
      </div>
    </>
  );
}
function Player({
  course,
  row,
  data,
  mark,
}: Pick<Props, "course" | "row" | "data" | "mark">) {
  const ref = useRef<HTMLVideoElement>(null),
    tap = useRef(-1000),
    [playing, play] = useState(false),
    [time, seek] = useState(0),
    [full, expand] = useState(false),
    [failure, warn] = useState(""),
    [length, setLength] = useState(row.duration),
    [ready, enable] = useState(false);
  const notify = useRef(mark);
  useEffect(() => {
    notify.current = mark;
  }, [mark]);
  useEffect(() => {
    const video = ref.current!;
    const ticks = new Set<number>();
    let pending = false,
      disposed = false,
      previous = -1;
    function sample() {
      const t = video.currentTime;
      if (
        !video.seeking &&
        !video.paused &&
        previous >= 0 &&
        t > previous &&
        t - previous < 1.25
      ) {
        for (let i = Math.floor(previous); i <= Math.floor(t); i++)
          ticks.add(i);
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
            position: Math.min(row.duration, Math.floor(video.currentTime)),
            ticks: batch,
          });
          batch.forEach((i) => ticks.delete(i));
          if (!disposed) {
            if (res.complete) notify.current(row.id);
            warn("");
          }
        } while (ticks.size);
      } catch {
        if (!disposed) warn("Progress could not sync. Retrying…");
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
  function jump(d: number) {
    const v = ref.current!;
    if (v.duration)
      v.currentTime = Math.max(0, Math.min(v.duration, v.currentTime + d));
  }
  return (
    <div
      className={
        full
          ? "fixed inset-0 z-[100] flex flex-col justify-center bg-slate-950 p-3 text-white"
          : "space-y-2"
      }
    >
      <div className={"relative " + (full ? "min-h-0 flex-1" : "aspect-video")}>
        <video
          ref={ref}
          className="pointer-events-none h-full w-full bg-black"
          src={data.assets[0]}
          playsInline
          disablePictureInPicture
          controlsList="nodownload"
          onLoadedMetadata={(e) => {
            e.currentTarget.currentTime =
              data.position >= row.duration ? 0 : data.position;
            setLength(Math.ceil(e.currentTarget.duration));
            enable(true);
          }}
          onPlay={() => play(true)}
          onPause={() => play(false)}
          onError={() =>
            warn("Video unavailable. Reopen the lesson to refresh access.")
          }
        />
        <div
          className="absolute inset-0 touch-manipulation select-none"
          onContextMenu={(e) => e.preventDefault()}
          onPointerUp={(e) => {
            if (e.button !== 0) return;
            if (e.timeStamp - tap.current < 350)
              jump(
                e.clientX - e.currentTarget.getBoundingClientRect().left <
                  e.currentTarget.clientWidth / 2
                  ? -5
                  : 5,
              );
            tap.current = e.timeStamp;
          }}
        />
      </div>
      <input
        className="w-full"
        type="range"
        min={0}
        max={length}
        value={Math.floor(time)}
        aria-label="Seek"
        onChange={(e) => (ref.current!.currentTime = Number(e.target.value))}
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          className={ghost}
          disabled={!ready}
          onClick={() => {
            const v = ref.current!;
            if (v.paused) void v.play().catch(() => warn("Tap play to retry."));
            else v.pause();
          }}
        >
          {playing ? "Pause" : "Play"}
        </button>
        {[-5, 5].map((d) => (
          <button
            className={ghost}
            key={d}
            disabled={!ready}
            onClick={() => jump(d)}
          >
            {d > 0 ? "+" : ""}
            {d}s
          </button>
        ))}
        <select
          aria-label="Playback speed"
          className="p-2 text-slate-900 bg-white"
          defaultValue="1"
          onChange={(e) => (ref.current!.playbackRate = Number(e.target.value))}
        >
          {[0.5, 0.75, 1, 1.25, 1.5, 2].map((x) => (
            <option key={x} value={x}>
              {x}×
            </option>
          ))}
        </select>
        <button className={ghost} onClick={() => expand(!full)}>
          {full ? "Exit" : "Full"}
        </button>
      </div>
      <p>
        {Math.floor(time)} / {length} seconds ·{" "}
        {!course
          ? "Free preview"
          : row.complete
            ? "✓ Completed"
            : "Watch 90% to complete"}
      </p>
      {failure && <p role="alert">{failure}</p>}
    </div>
  );
}

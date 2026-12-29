"use client";
import { useEffect, useSyncExternalStore } from "react";
import Link from "@/components/common/AppLink";
import { PlayCircle } from "lucide-react";
import { trackLearningEvent } from "@/lib/learning-events";
import { readScienceInterest } from "@/lib/learn/science-interest";

const never = () => () => {};

/** Signed-out dashboard: the free first lesson, for a guest who has been practising Science PYQs. */
export default function GuestScienceLesson({ base, courses }: { base: string; courses: { sku: string; title: string }[] }) {
  const interest = useSyncExternalStore(never, readScienceInterest, () => null);
  const picks = interest === "science" ? courses : courses.filter((c) => c.sku === interest);
  const shown = picks.length > 0 ? interest : null;
  useEffect(() => {
    if (shown) trackLearningEvent("course_nudge_view", { sku: shown, source: "guest_dashboard" }, `guest_dashboard:${shown}`);
  }, [shown]);

  if (!shown) return null;
  const name = picks.length === 1 ? picks[0].title : "Science";
  return (
    <section aria-label={`Free ${name} lesson`} className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-ink sm:px-6">
      <div className="min-w-0">
        <h2 className="text-sm font-black">Practising {name}? Lesson 1 is free.</h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">A short video, a revision sheet and a quiz. No sign-in needed.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {picks.map((c) => (
          <Link key={c.sku} prefetch={false} href={`${base}/learn/courses/${c.sku}#free-lesson`} onClick={() => trackLearningEvent("course_nudge_open", { sku: c.sku, source: "guest_dashboard" })}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
            <PlayCircle aria-hidden className="size-4 shrink-0" /> {picks.length === 1 ? "Watch the free lesson" : c.title}
          </Link>
        ))}
      </div>
    </section>
  );
}

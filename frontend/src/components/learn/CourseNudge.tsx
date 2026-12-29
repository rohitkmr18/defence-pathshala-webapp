"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "@/components/common/AppLink";
import { PlayCircle } from "lucide-react";
import { owns, storePost, type StoreStatus } from "@/app/learn/courses/store-client";
import { getCorrectKey, type OptionKey, type PracticeQuestion } from "@/lib/practice-types";
import { LEARN_ON } from "@/lib/learn/mode";
import { pickCourseNudge } from "@/lib/learn/pyq-nudge";
import { trackLearningEvent } from "@/lib/learning-events";

/** After a PYQ set: the free first lesson of the science subject the learner missed most. */
export default function CourseNudge({ questions, answers }: { questions: PracticeQuestion[]; answers: Record<string, OptionKey> }) {
  const pick = useMemo(
    () => pickCourseNudge(questions.filter((q) => answers[q.id] && getCorrectKey(q)).map((q) => ({ topic: q.topic, correct: answers[q.id] === getCorrectKey(q) }))),
    [questions, answers],
  );
  const sku = LEARN_ON ? pick?.sku : undefined;
  const [showFor, setShowFor] = useState<string>();

  // Buyers never see it. Guests do, because the first lesson needs no sign-in.
  useEffect(() => {
    if (!sku) return;
    let live = true;
    const show = () => {
      if (!live) return;
      setShowFor(sku);
      trackLearningEvent("course_nudge_view", { sku, source: "pyq_result" }, sku);
    };
    storePost<StoreStatus>("status")
      .then((status) => { if (!owns(status, sku)) show(); })
      .catch((e: Error) => { if (e.message === "401") show(); });
    return () => { live = false; };
  }, [sku]);

  if (!pick || !sku || showFor !== sku) return null;
  return (
    <section aria-label={`Free ${pick.title} lesson`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-ink sm:px-6">
      <div className="min-w-0">
        <h3 className="text-sm font-black">{pick.title}: {pick.wrong} of {pick.answered} wrong</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-700">Try the first {pick.title} lesson free: a short video, a revision sheet and a quiz.</p>
      </div>
      <Link prefetch={false} href={`/learn/courses/${sku}#free-lesson`} onClick={() => trackLearningEvent("course_nudge_open", { sku, source: "pyq_result" })}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-bold text-white hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
        <PlayCircle aria-hidden className="size-4 shrink-0" /> Watch the free lesson
      </Link>
    </section>
  );
}

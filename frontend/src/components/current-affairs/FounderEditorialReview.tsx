"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CheckCircle2, LockKeyhole } from "lucide-react";
import EditorialMarkdown from "./EditorialMarkdown";

type Question = { question: string; options: Record<string, string>; correctOption: string; explanation: string; examEdge: string; sourceUrl: string };
type Story = { headline: string; subject: string; topic: string; examTags: string[]; editorialMarkdown: string;
  sourceName: string; sourceDate: string; sourceUrl: string; dpScore: number; linkedPyqIds: string[]; mcqs: Question[] };
type Snapshot = {
  edition: { title: string; summary: string; editorialMarkdown?: string; stories: Story[] };
  window: { start: string; end: string };
  evidence: { warnings: string[]; stories: { sources: { url: string; excerpt?: string }[] }[] };
  coverage?: { url: string; group: string; status: string }[];
};
type Review = { draftId: string; sha256: string; content: Snapshot };
const ist = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default function FounderEditorialReview({ initialDate, publicationEnabled }: { initialDate: string; publicationEnabled: boolean }) {
  const [selection, setSelection] = useState({ date: initialDate, version: 0 });
  const [loaded, setLoaded] = useState<{ key: string; review?: Review; error?: string }>({ key: "" });
  const [approval, setApproval] = useState<{ key: string; pending?: boolean; error?: string; date?: string }>();
  const key = selection.date + "/" + selection.version;
  const review = loaded.key === key ? loaded.review : undefined;
  const error = loaded.key === key ? loaded.error : undefined;
  const currentApproval = approval?.key === key ? approval : undefined;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/current-affairs/editorial-review?date=" + selection.date, {
          cache: "no-store", signal: controller.signal,
        });
        const packet = await response.json();
        if (!response.ok) throw new Error(packet.error || "Review unavailable.");
        const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(packet.snapshot));
        const digest = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
        if (packet.sha256 !== digest || packet.draftId !== selection.date + "-" + digest) {
          throw new Error("The downloaded review did not pass its integrity check.");
        }
        const content = JSON.parse(packet.snapshot) as Snapshot;
        if (!Array.isArray(content.edition?.stories) || !Array.isArray(content.evidence?.warnings) ||
            !Number.isFinite(Date.parse(content.window?.start)) || !Number.isFinite(Date.parse(content.window?.end))) {
          throw new Error("This revision lacks a complete editorial review package.");
        }
        if (!controller.signal.aborted) setLoaded({ key, review: { draftId: packet.draftId, sha256: digest, content } });
      } catch (failure) {
        if (!controller.signal.aborted) setLoaded({ key, error: failure instanceof Error ? failure.message : "Review unavailable." });
      }
    }
    void load();
    return () => controller.abort();
  }, [key, selection.date]);

  async function approve() {
    if (!review || !publicationEnabled || currentApproval?.pending || currentApproval?.date) return;
    setApproval({ key, pending: true });
    try {
      const response = await fetch("/api/current-affairs/editorial-review", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draftId: review.draftId, sha256: review.sha256 }),
      });
      const result = await response.json();
      if (!response.ok || result.date !== selection.date) throw new Error(result.error || "Publication could not be confirmed. Check the dated edition before retrying.");
      setApproval({ key, date: result.date });
    } catch (failure) {
      setApproval({ key, error: failure instanceof Error ? failure.message : "Publication could not be confirmed." });
    }
  }

  const reload = () => setSelection(previous => ({ ...previous, version: previous.version + 1 }));
  const content = review?.content;
  return <main className="min-h-screen bg-slate-50 text-slate-900">
    <div className="bg-slate-950 text-white">
      <div className="mx-auto max-w-5xl px-5 py-9 sm:px-8 sm:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-blue-200"><LockKeyhole size={15} /> Private founder review</span>
          <label className="flex items-center gap-2 text-sm text-slate-200">Edition date
            <input aria-label="Edition date" type="date" value={selection.date} max={initialDate} disabled={currentApproval?.pending}
              onChange={event => { if (event.target.value) setSelection({ date: event.target.value, version: 0 }); }}
              className="rounded-md border border-slate-600 bg-slate-900 px-2 py-2 text-white [color-scheme:dark]" />
          </label>
        </div>
        <h1 className="mt-7 max-w-3xl text-3xl font-bold tracking-tight sm:text-5xl">{content?.edition.title ?? "Current Affairs editorial review"}</h1>
        {content && <><p className="mt-4 max-w-3xl text-base leading-7 text-slate-300">{content.edition.summary}</p>
          <p className="mt-4 text-sm text-blue-200">{content.edition.stories.length} stories · {content.edition.stories.reduce((n, story) => n + story.mcqs.length, 0)} MCQs</p>
          <p className="mt-1 text-sm text-slate-300">{ist.format(new Date(content.window.start))} to {ist.format(new Date(content.window.end))} IST</p></>}
      </div>
    </div>
    <div className="mx-auto max-w-5xl space-y-6 px-5 py-6 sm:px-8 sm:py-9">
      {!content && <div className="rounded-xl border border-slate-200 bg-white p-5" role={error ? "alert" : "status"}>
        {error ?? "Loading and checking the private draft…"}
        {error && <button type="button" onClick={reload}
          className="ml-3 font-semibold text-blue-700 underline">Reload draft</button>}
      </div>}
      {content && <>
        <section aria-label="Source coverage and warnings" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Source coverage and warnings</h2>
          {content.evidence.warnings.length > 0 && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-amber-900">
            {content.evidence.warnings.map((warning, index) => <li key={index}>{warning}</li>)}
          </ul>}
          {content.coverage?.length ? <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
            {content.coverage.map((entry, index) => <li key={index} className="min-w-0 rounded-lg bg-slate-50 px-3 py-2">
              <span className="font-semibold">{entry.group} · {entry.status.replaceAll("_", " ")}</span><span className="block break-all text-xs text-slate-600">{entry.url}</span>
            </li>)}
          </ul> : <p className="mt-3 text-sm text-slate-600">This revision has no stored source coverage report.</p>}
        </section>
        {content.edition.editorialMarkdown && <section aria-label="Edition manuscript" className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <EditorialMarkdown source={content.edition.editorialMarkdown} allowImages={false} />
        </section>}
        {content.edition.stories.map((story, index) => <article key={index} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <p className="font-semibold text-blue-800">{story.subject} · {story.topic}</p>
            <span className="rounded-full bg-blue-50 px-3 py-1 font-semibold text-blue-900">DP {story.dpScore}/100</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">{story.headline}</h2>
          <p className="mt-2 text-sm text-slate-600">{story.examTags.join(" · ")}</p>
          <EditorialMarkdown source={story.editorialMarkdown} allowImages={false} />
          <p className="mt-4 text-sm text-slate-600"><a href={story.sourceUrl} rel="noopener noreferrer" target="_blank" className="font-semibold text-blue-700 underline">{story.sourceName}</a> · {story.sourceDate}</p>
          {content.evidence.stories?.[index]?.sources?.length > 0 && <details className="mt-4 rounded-lg border border-slate-200 p-3 text-sm">
            <summary className="cursor-pointer font-semibold">Primary evidence</summary>
            {content.evidence.stories[index].sources.map((source, sourceIndex) => <div key={sourceIndex} className="mt-3 break-words text-slate-700">
              <span className="break-all text-xs text-slate-600">{source.url}</span>
              {source.excerpt && <blockquote className="mt-1 border-l-2 border-blue-200 pl-3">{source.excerpt}</blockquote>}
            </div>)}
          </details>}
          <div className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="font-semibold">Linked PYQs</h3>
            {story.linkedPyqIds.length ? <ul className="mt-2 flex flex-wrap gap-2 text-sm">{story.linkedPyqIds.map(id => <li key={id}>
              <Link href={`/pyq/${encodeURIComponent(id)}?edition=${selection.date}`} prefetch={false} className="text-blue-700 underline">{id}</Link>
            </li>)}</ul> : <p className="mt-2 text-sm text-slate-600">No eligible PYQs linked.</p>}
          </div>
          {story.mcqs.length > 0 && <section className="mt-6 border-t border-slate-100 pt-4">
            <h3 className="font-semibold">MCQs</h3>
            <ol className="mt-3 space-y-4">{story.mcqs.map((question, questionIndex) => <li key={questionIndex} className="rounded-xl bg-slate-50 p-4">
              <p className="font-semibold">{question.question}</p>
              <ul className="mt-2 space-y-1 text-sm">{Object.entries(question.options).map(([option, text]) =>
                <li key={option} className={option === question.correctOption ? "font-semibold text-emerald-800" : "text-slate-700"}>
                  {option}. {text} {option === question.correctOption && <span> (correct)</span>}
                </li>)}</ul>
              <p className="mt-3 text-sm leading-6">{question.explanation}</p>
              <p className="mt-2 text-sm leading-6"><strong>Exam Edge</strong> {question.examEdge}</p>
            </li>)}</ol>
          </section>}
        </article>)}
        <section aria-label="Approve exact draft" className="rounded-2xl border border-blue-200 bg-blue-50 p-5 sm:p-7">
          <h2 className="text-lg font-semibold">Approve this draft</h2>
          <p className="mt-2 break-all font-mono text-xs text-slate-700"><span className="font-semibold">Draft ID</span> {review.draftId}</p>
          <p className="mt-1 break-all font-mono text-xs text-slate-700"><span className="font-semibold">SHA-256</span> {review.sha256}</p>
          {!publicationEnabled && <p className="mt-3 text-sm text-slate-700">Publication is disabled in this environment.</p>}
          {currentApproval?.error && <div className="mt-3 text-sm">
            <p role="alert" className="font-medium text-red-800">{currentApproval.error}</p>
            <button type="button" onClick={reload} className="mt-2 font-semibold text-blue-700 underline">Reload draft</button>
          </div>}
          {currentApproval?.date
            ? <Link href={`/current-affairs/${currentApproval.date}`} className="mt-4 inline-flex items-center gap-2 font-semibold text-blue-800">
                <CheckCircle2 size={18} /> View published edition <ArrowUpRight size={16} />
              </Link>
            : <button type="button" disabled={!publicationEnabled || currentApproval?.pending} onClick={approve}
              className="mt-4 w-full rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-400 sm:w-auto">
              {currentApproval?.pending ? "Publishing…" : "Approve & Publish"}
            </button>}
        </section>
      </>}
    </div>
  </main>;
}

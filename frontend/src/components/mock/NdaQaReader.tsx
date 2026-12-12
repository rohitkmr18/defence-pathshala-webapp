"use client";

import { useState } from "react";
import MathText from "@/components/common/MathText";
import type { NdaQaQuestion } from "@/lib/mock/nda-qa";

export default function NdaQaReader({ questions }: { questions: NdaQaQuestion[] }) {
  const [index, setIndex] = useState(0);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const question = questions[index];
  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-6" aria-label="Draft question reader">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm font-semibold">Question
          <select className="rounded-lg border border-slate-300 px-2 py-1" value={index} onChange={(event) => setIndex(Number(event.target.value))}>
            {questions.map((item, number) => <option key={item.id} value={number}>{item.number} of {questions.length}</option>)}
          </select>
        </label>
        <div role="group" aria-label="Question language" className="flex gap-2">
          <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white">English</button>
          <button type="button" onClick={() => setLanguage("hi")} aria-pressed={language === "hi"} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold aria-pressed:bg-slate-900 aria-pressed:text-white">हिन्दी</button>
        </div>
      </div>
      {question.sharedContext && <aside className="rounded-xl bg-slate-100 p-4" aria-label="Shared context"><h2 className="mb-2 text-sm font-bold">Shared context</h2><div lang={language}><MathText text={question.sharedContext[language]} className="whitespace-pre-wrap" /></div></aside>}
      <div lang={language} className="text-lg font-semibold"><MathText text={question.bilingual[language]} className="whitespace-pre-wrap" /></div>
      <ul className="grid gap-2">
        {question.options.map((option) => <li key={option.key} className="flex gap-3 rounded-xl border border-slate-200 p-3"><strong>{option.key}</strong><MathText text={option.text} className="whitespace-pre-wrap" /></li>)}
      </ul>
      <div className="flex justify-between gap-3">
        <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-50" type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Previous question</button>
        <button className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white disabled:opacity-50" type="button" disabled={index + 1 === questions.length} onClick={() => setIndex(index + 1)}>Next question</button>
      </div>
    </section>
  );
}

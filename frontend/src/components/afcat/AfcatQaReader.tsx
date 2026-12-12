"use client";

import { useState } from "react";
import AfcatVisualQuestion from "@/components/afcat/AfcatVisualQuestion";
import type { AfcatDisplayQuestion } from "@/lib/afcat/visual-types";

export default function AfcatQaReader({ questions }: { questions: AfcatDisplayQuestion[] }) {
  const [position, setPosition] = useState(0);
  const question = questions[position];
  return (
    <section className="space-y-4" aria-label="AFCAT draft question reader">
      <label className="inline-flex items-center gap-2 text-sm font-semibold">Question
        <select className="rounded-lg border border-slate-300 bg-white px-2 py-1" value={position} onChange={(event) => setPosition(Number(event.target.value))}>
          {questions.map((item, index) => <option key={item.id} value={index}>{item.number} of {questions.length}</option>)}
        </select>
      </label>
      <AfcatVisualQuestion question={question} selected={null} onSelect={() => {}} disabled />
    </section>
  );
}

"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { Info, X } from "lucide-react";

const PARAMETERS: Array<[string, number]> = [
  ["Empirical PYQ likelihood", 30],
  ["Static–current durability", 20],
  ["Question depth / yield", 20],
  ["Cross-exam relevance", 10],
  ["Source provenance", 8],
  ["Novelty / coverage", 5],
  ["Defence / security bonus", 5],
  ["Immediate significance", 2],
];

/**
 * DP Score pill with an (i) button that explains how the score is calculated.
 * Rendered inside a <summary>, so every interaction stops the click from
 * toggling the parent <details>.
 */
export default function DpScoreBadge({ score }: { score: number | null }) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const swallow = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <span ref={wrapperRef} className="relative inline-flex items-center gap-1.5" onClick={swallow}>
      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-600">
        DP Score {score ?? "—"}/100
      </span>
      <button
        type="button"
        aria-label="How is the DP Score calculated?"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={(event) => {
          swallow(event);
          setOpen((value) => !value);
        }}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-500 transition hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        <Info className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="How the DP Score is calculated"
          className="absolute right-0 top-8 z-30 w-[min(20rem,calc(100vw-3rem))] cursor-default rounded-2xl border border-slate-200 bg-white p-4 text-left text-xs font-normal leading-5 text-slate-700 shadow-xl"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-black text-slate-950">How the DP Score is calculated</p>
            <button
              type="button"
              aria-label="Close"
              onClick={(event) => {
                swallow(event);
                setOpen(false);
              }}
              className="-mr-1 -mt-1 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1">
            Every story is scored out of 100 on its examination utility, not media popularity.
            PYQ evidence (CDS and CAPF first, then NDA and UPSC) outweighs intuition.
          </p>
          <ul className="mt-2 space-y-1">
            {PARAMETERS.map(([label, marks]) => (
              <li key={label} className="flex justify-between gap-3">
                <span>{label}</span>
                <span className="font-bold text-slate-950">{marks}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2">
            <span className="font-bold text-slate-950">Grades:</span> A 85–100 high priority · B 75–84 good utility · C 68–74 selective · below 68 normally excluded.
          </p>
          <p className="mt-1.5">
            Marks are deducted for ceremonial announcements, duplicate coverage, trivia, weak sourcing and unsupported claims.
          </p>
        </div>
      )}
    </span>
  );
}

"use client";

import type { MouseEvent } from "react";
import { ArrowDown, Eye } from "lucide-react";

const reducedMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Jump to a section: smooth unless the learner prefers reduced motion, then move focus there so keyboard users land in it. */
function jump(event: MouseEvent<HTMLAnchorElement>, id: string, open = false) {
  const target = document.getElementById(id);
  if (!target) return;
  event.preventDefault();
  if (open) target.querySelector("details")?.setAttribute("open", "");
  target.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
  const focusable = open ? target.querySelector<HTMLElement>("summary") : target;
  focusable?.focus({ preventScroll: true });
  history.replaceState(null, "", `#${id}`);
}

/** Primary: go to the mocks. Secondary: open the clearly illustrative analysis preview. Both work as plain anchors without script. */
export default function HubHeroActions({ hasDemo }: { hasDemo: boolean }) {
  const base = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold motion-safe:transition motion-safe:active:scale-[0.97] focus-visible:outline-brass-soft! focus-visible:outline-offset-2!";
  return (
    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
      <a href="#available-mocks" onClick={(e) => jump(e, "available-mocks")} className={`${base} bg-brass-soft text-ink hover:bg-brass`}>
        Browse available mocks <ArrowDown className="h-4 w-4" aria-hidden />
      </a>
      {hasDemo && (
        <a href="#analysis-demo" onClick={(e) => jump(e, "analysis-demo", true)} className={`${base} border border-white/25 text-white hover:bg-white/10`}>
          <Eye className="h-4 w-4" aria-hidden /> Preview the analysis
          <span className="sr-only"> (illustrative example)</span>
        </a>
      )}
    </div>
  );
}

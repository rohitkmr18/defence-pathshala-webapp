"use client";

import type { ReactNode } from "react";
import { trackLearningEvent } from "@/lib/learning-events";

/** Counts taps on a link that a server section renders. */
export function Tracked({ section, cta, children }: { section: string; cta: string; children: ReactNode }) {
  return <span className="contents" onClick={() => trackLearningEvent("landing_cta_click", { section, cta })}>{children}</span>;
}

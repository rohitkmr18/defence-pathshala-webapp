/** Translate the visible dashboard mode into a mock catalogue selection, not a purchase. */
export function dashboardMockContext(tab: string | null, targets: readonly string[], afcat = false) {
  if (afcat) return { exam: "AFCAT", fullPaper: null, sectionalPaper: null };
  if (tab === "nda-maths" || tab === "nda-gat") {
    return { exam: "NDA", fullPaper: tab, sectionalPaper: tab };
  }
  if (tab === "english" || tab === "maths") {
    // There is no CDS Maths full mock or CDS English sectional pool today.
    return { exam: "CDS", fullPaper: tab === "english" ? "cds-english" : null, sectionalPaper: null };
  }
  const eligibleTargets = [...new Set(targets.flatMap(target => {
    const exam = target.trim().toUpperCase();
    if (exam === "CAPF-AC" || exam === "CAPF (AC)") return ["CAPF"];
    return ["CDS", "CAPF", "NDA", "AFCAT"].includes(exam) ? [exam] : [];
  }))];
  // GS is a shared view. Do not take sides between several target exams.
  const exam = eligibleTargets.length === 1 ? eligibleTargets[0] : null;
  return { exam, fullPaper: exam === "CDS" ? "cds-gk" : null, sectionalPaper: null };
}

export function dashboardMockHref(context: ReturnType<typeof dashboardMockContext>, mode: "full" | "sectional") {
  const params = new URLSearchParams();
  if (mode === "sectional") params.set("mode", "sectional");
  if (context.exam) params.set("exam", context.exam);
  const paper = mode === "full" ? context.fullPaper : context.sectionalPaper;
  if (paper) params.set("paper", paper);
  const qs = params.toString();
  return `/mock-tests${qs ? `?${qs}` : ""}#${mode === "full" ? "available-mocks" : "sectional-select-title"}`;
}

export function dashboardSectionalFocus(exam: unknown, paper: unknown) {
  const selected = exam === "AFCAT" || exam === "CDS" ? exam : exam === "CAPF" ? "CAPF (AC)" : "NDA";
  return { exam: selected, paperIndex: selected === "NDA" && exam === "NDA" && paper === "nda-gat" ? 1 : 0 } as const;
}

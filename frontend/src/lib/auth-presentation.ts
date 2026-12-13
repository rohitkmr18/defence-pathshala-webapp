import { safeAuthNext } from "./auth-redirect";
import { parsePaidMockIntent, sectionalIntentLabel } from "./mock/paid-mock-intent";

const fullPapers = {
  "/mock/nda-maths": { label: "NDA Mathematics", exam: "NDA", paper: "nda-maths" },
  "/mock/nda-gat": { label: "NDA GAT", exam: "NDA", paper: "nda-gat" },
  "/mock/cds-gk": { label: "CDS General Knowledge", exam: "CDS", paper: "cds-gk" },
  "/mock/cds-english": { label: "CDS English", exam: "CDS", paper: "cds-english" },
  "/mock/capf-p1": { label: "CAPF (AC) Paper I", exam: "CAPF", paper: "capf-p1" },
  "/afcat/lab": { label: "AFCAT", exam: "AFCAT", paper: "afcat-full" },
} as const;

type Presentation = { eyebrow: string; title: string; body: string; back: string; backLabel: string; bonus?: "full" | "sectional" | "wallet"; selection?: string };
const dashboard: Presentation = {
  eyebrow: "Your Command Centre", title: "Know what to revise next",
  body: "Keep your practice, scores and weak topics together, so you know where to focus tomorrow.",
  back: "/dashboard", backLabel: "Browse without signing in",
};

export function authPresentation(rawNext: string | null | undefined): Presentation {
  const next = safeAuthNext(rawNext);
  const url = new URL(next, "https://auth.invalid");
  const path = url.pathname.replace(/\/$/, "");
  const parent = path.split("/").slice(0, 3).join("/");
  const paper = Object.prototype.hasOwnProperty.call(fullPapers, parent) ? fullPapers[parent as keyof typeof fullPapers] : undefined;
  if (paper) {
    const params = new URLSearchParams({ exam: paper.exam, paper: paper.paper });
    return {
      eyebrow: "Full mock", title: `Continue to your ${paper.label} mock`,
      body: "Sign in to return to this paper. Nothing starts and no coins are spent until you confirm.",
      bonus: "full", back: `/mock-tests?${params}#available-mocks`, backLabel: "Back to full mocks",
    };
  }
  if (path === "/mock-tests" && url.searchParams.get("mode") === "sectional") {
    const intent = parsePaidMockIntent(url.searchParams.get("intent"));
    return {
      eyebrow: "Sectional practice", title: "Continue to your sectional test",
      body: "Keep your selection and question count. After signing in, you can review it before you start.",
      bonus: "sectional", selection: intent?.kind === "sectional" ? sectionalIntentLabel(intent) : undefined,
      back: "/mock-tests?mode=sectional", backLabel: "Back to sectional tests",
    };
  }
  if (path === "/mock-tests") return { ...dashboard, eyebrow: "Mock practice", title: "Get back to your mocks", body: "See your unlocked papers, past attempts and the next mock for your exam.", back: next, backLabel: "Browse mocks", bonus: "sectional" };
  if (path === "/dashboard/wallet") return {
    eyebrow: "Defence Pathshala Wallet", title: "Open your Wallet",
    body: "See your balance, claim an eligible bonus, or return to the mock you selected. Signing in does not charge you.",
    back: "/mock-tests", backLabel: "Back to mocks", bonus: "wallet",
  };
  if (path === "/dashboard/practice/full-paper") return {
    eyebrow: "Previous-year paper", title: "Continue to your previous-year paper",
    body: "Sign in to save this timed attempt and review your score and answers afterwards.",
    back: "/dashboard/practice", backLabel: "Browse practice",
  };
  if (path === "/dashboard/practice/session") return {
    eyebrow: "Practice", title: "Save this practice session",
    body: "Sign in to keep a record of your work and see which topics need another round.",
    back: next, backLabel: "Back to practice",
  };
  if (path === "/dashboard/mistakes") return {
    eyebrow: "Mistakes Vault", title: "Turn mistakes into revision",
    body: "Sign in to review the questions you got wrong and use them to plan your next practice.",
    back: "/dashboard", backLabel: "Back to dashboard",
  };
  if (path === "/afcat/dashboard") return {
    eyebrow: "AFCAT progress", title: "See your AFCAT scores",
    body: "Sign in with the same email you used to practise to see your saved attempts and results.",
    back: "/afcat", backLabel: "Back to AFCAT",
  };
  return dashboard;
}

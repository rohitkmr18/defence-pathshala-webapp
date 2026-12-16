/** Papers served by the generic DP mock engine. Adding a paper here is the only switch the
 *  routes and catalogue need; marking, duration and blueprint always come from mock_tests. */
export const MOCK_PAPER_IDS = ["cds-gk", "cds-english", "cds-maths", "capf-p1", "nda-maths", "nda-gat"] as const;
export type MockPaperId = (typeof MOCK_PAPER_IDS)[number];
export const DEFAULT_MOCK_PAPER: MockPaperId = "cds-gk";

export const isMockPaperId = (v: unknown): v is MockPaperId =>
  typeof v === "string" && (MOCK_PAPER_IDS as readonly string[]).includes(v);

/** Learner-facing copy per paper. No marks or counts here: those are read from the test row. */
export const MOCK_PAPER_COPY: Record<MockPaperId, {
  label: string; badge: string; headline: string; empty: string; areas: string; signIn: string; intro: string; pattern: string; related: { href: string; label: string };
}> = {
  "cds-gk": {
    label: "CDS GK",
    badge: "CDS GK · Full-length mock",
    headline: "Test your CDS GK readiness.",
    empty: "No CDS GK mock is published yet.",
    areas: "Accuracy heatmap across all nine GK areas",
    signIn: "Create an account or sign in to start and resume your CDS GK mock, save answers, and review your performance.",
    intro: "Original Defence Pathshala questions, not repeated PYQs. Attempt under UPSC CDS exam conditions and see exactly where you lose marks.",
    pattern: "UPSC CDS pattern · mixed subject order, as in the real paper",
    related: { href: "/pyqs/cds", label: "Explore CDS PYQs" },
  },
  "cds-english": {
    label: "CDS English",
    badge: "CDS English · Full-length mock",
    headline: "Test your CDS English readiness.",
    empty: "No CDS English mock is published yet.",
    areas: "Accuracy across Vocabulary, Grammar, Reading and Sentence Organisation",
    signIn: "Create an account or sign in to start and resume your CDS English mock, save answers, and review your performance.",
    intro: "Original Defence Pathshala questions, not repeated PYQs. Attempt under UPSC CDS exam conditions and see exactly where you lose marks.",
    pattern: "UPSC CDS pattern · mixed subject order, as in the real paper",
    related: { href: "/pyqs/cds", label: "Explore CDS PYQs" },
  },
  "cds-maths": {
    label: "CDS Mathematics",
    badge: "CDS Mathematics · Full-length mock",
    headline: "Test your CDS Elementary Mathematics readiness.",
    empty: "No CDS Mathematics mock is published yet.",
    areas: "Review performance across Mathematics topics",
    signIn: "Sign in to start or resume your CDS Mathematics mock and review your performance.",
    intro: "Attempt an original timed paper in English or Hindi. Switch question language without losing your answers.",
    pattern: "UPSC CDS Elementary Mathematics pattern",
    related: { href: "/pyqs/cds", label: "Explore CDS PYQs" },
  },
  "nda-maths": {
    label: "NDA Mathematics",
    badge: "NDA Mathematics · Full-length mock",
    headline: "Test your NDA Mathematics readiness.",
    empty: "No NDA Mathematics mock is available yet.",
    areas: "Accuracy by Mathematics topic",
    signIn: "Sign in to start or resume your NDA Mathematics mock and see your analysis.",
    intro: "One timed paper, with English and Hindi question text. Change language without losing your answers.",
    pattern: "UPSC NDA Mathematics pattern",
    related: { href: "/pyqs/nda", label: "Explore NDA PYQs" },
  },
  "nda-gat": {
    label: "NDA GAT",
    badge: "NDA GAT · Full-length mock",
    headline: "Test your NDA GAT readiness.",
    empty: "No NDA GAT mock is available yet.",
    areas: "Performance by GK subject and English topic",
    signIn: "Sign in to start or resume your NDA GAT mock and see your analysis.",
    intro: "One timed paper with English in Part A and bilingual General Knowledge in Part B. Switch the GK question language without changing your answers.",
    pattern: "UPSC NDA GAT pattern · 50 English and 100 General Knowledge questions",
    related: { href: "/pyqs/nda", label: "Explore NDA PYQs" },
  },
  "capf-p1": {
    label: "CAPF Paper I",
    badge: "CAPF (AC) Paper I · Full-length mock",
    headline: "Test your CAPF Paper I readiness.",
    empty: "No CAPF Paper I mock is published yet.",
    areas: "Accuracy across Science, History, Geography, Economy, Polity, Environment, Current Affairs and Mental Ability",
    signIn: "Create an account or sign in to start and resume your CAPF Paper I mock, save answers, and review your performance.",
    intro: "Built around UPSC CAPF Paper I patterns and previous-year themes. Attempt under exam conditions and see exactly where you lose marks.",
    pattern: "UPSC CAPF Paper I pattern · mixed subject order, as in the real paper",
    related: { href: "/pyqs/capf", label: "Explore CAPF PYQs" },
  },
};

/** Paper label used by the shared PYQ analysis engine (mockReviewToPractice). */
export const MOCK_PRACTICE_PAPER: Record<MockPaperId, string> = {
  "cds-gk": "General Knowledge", "cds-english": "English", "cds-maths": "Elementary Mathematics", "capf-p1": "General Ability and Intelligence", "nda-maths": "Mathematics", "nda-gat": "General Ability Test",
};

/** Catalogue and player URLs. Session pages load by session id, so the paper segment is cosmetic
 *  but kept accurate for sharing, sign-in redirects and analytics. */
export const mockCatalogueHref = (paper: MockPaperId, testId?: string) =>
  `/mock/${paper}${testId ? `?testId=${encodeURIComponent(testId)}` : ""}`;
export const mockSessionHref = (paper: string | null | undefined, sessionId: string) =>
  `/mock/${isMockPaperId(paper) ? paper : DEFAULT_MOCK_PAPER}/${sessionId}`;

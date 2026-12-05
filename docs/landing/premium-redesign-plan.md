# Landing page audit and premium redesign plan

Status: implemented on branch `claude/nice-galileo-aztxst` (headline: "Every PYQ decoded. Every mock debriefed."; brass accent; founder credentials without the BSF role). Base: `main` at 2e6c349.
Scope: `frontend/src/app/page.tsx` and `frontend/src/components/home/*`.

---

## Part 1: Audit

### 1.1 What the page shows today (top to bottom)

| # | Section | Component | What it says |
|---|---|---|---|
| 1 | Home navbar | inline in `page.tsx` | Logo, Login, hamburger |
| 2 | Hero | `HeroSection.tsx` | "Crack the Pattern. Master the Exam.", exam picker, 1–2 CTAs, founder text strip |
| 3 | Current Affairs | `HomeCurrentAffairs.tsx` | 3 text cards: daily CA, quiz, monthly capsule |
| 4 | Free Library | `HomeFreeLibrary.tsx` | eBook promo with stacked covers |
| 5 | Product showcase | `ProductShowcase.tsx` | 3 text cards: Practice, Mocks, Decode PYQs |
| 6 | Founder | `FounderCredibility.tsx` | Photo, one credential line, About link |
| 7 | FAQ + final CTA | `ObjectionAndFinalCtaSection.tsx` | 8 FAQs, dark CTA block |
| 8 | Explore links | `PublicExploreLinks` | Crawlable hub links with live question counts |
| 9 | Footer | inline | 17 flat links + socials |

### 1.2 Key findings

**A. The product's strongest features are not on the page.** The app already has:

- **Post-mock debrief** (`components/mock/MockResult.tsx`): score, accuracy, attempted share, time used and seconds per question, marks lost to negative marking, question map, subject and difficulty breakdowns, time analysis, filtered question review.
- **Personalised dashboard** (`components/dashboard/*`): continue-where-you-left, next-action card, recurring weak areas across mocks, accuracy trend sparkline, mock analytics hub, target exam and year, subject analytics.
- **Mistakes vault** (`app/dashboard/mistakes`).
- **PYQ intelligence**: topic-wise PYQs with frequency and difficulty in the question bank, year × subject evidence matrix (`PyqEvidenceMatrix`), over 7,000 tagged PYQs according to the FAQ.

The landing page mentions none of this in visual form. "Analysis" shows up only in FAQ text and in one line of the final CTA. **The page sells content (PYQs, CA, eBooks), not the system (PYQ → mock → debrief → dashboard → next action), and the system is the moat.**

**B. Four finished sections are unused.** `PostMockIntelligenceSection`, `IntelligenceEngineSection`, `PostMockAnalyticsShowcase` and `HeroStats` are not imported anywhere. According to `repositioning.md`, they were removed for authenticity reasons: `PostMockAnalyticsShowcase` hard-codes fake scores (`DEMO_SUBJECTS`), and `HeroStats` claims "1500+ PYQs" and "9 subjects", which contradicts the FAQ's "over 7,000". That removal was correct, but it left a gap with nothing in its place. These four files should be deleted once the replacement ships, so nobody re-imports stale claims by mistake.

**C. Positioning is generic.** "Crack the Pattern. Master the Exam." could belong to any test-prep site. The subhead lists features ("Authentic PYQs, smart practice, exam-style mocks and performance insights"), not an outcome. Nothing says why an IIT-trained, serving officer built this, or what that means for the learner.

**D. The page leads with lead magnets.** Current Affairs and the Library sit right below the hero, above the core product. A first-time visitor sees news cards before they learn what DP actually is. Those are good retention hooks, but they are weak as a first impression.

**E. Authenticity assets are underused and inconsistent.**
- The credential string has three spellings: "CDS ×4" (hero), "CDS Written Qualified 4×" (founder section) and "AIR-163" vs "AIR 163" (final CTA).
- The BSF Assistant Commandant role, the single most differentiating fact, is missing from the hero and the founder strip. It appears only in the FAQ and on `/about`.
- The founder photo (in uniform) is small and sits halfway down the page.
- The answer-verification method (official UPSC key → independent AI solve → founder review → cancelled-question handling) is a real trust differentiator, but it is hidden inside FAQ #5.
- There is no first-person founder note anywhere on the home page.

**F. The visuals read as a default Tailwind SaaS page, not a premium brand.**
- The page has zero product imagery: no screenshot, no rendered UI, no chart. For an analytics product, that is the biggest single miss.
- Styling is plain slate/blue. There are no brand tokens beyond Geist and `--foreground`, and no signature visual motif.
- The hero is a narrow centred column (`max-w-4xl`) even at 1440 px, so most of the desktop width sits empty.
- `ProductShowcase` puts 3 cards in a 2-column grid, which leaves an orphan card.
- Sections use different paddings and container widths (`max-w-3xl`, `4xl`, `5xl`, `7xl`).
- `framer-motion` is already a dependency but the home page uses no motion at all.

**G. Conversion mechanics are weak.**
- CTA labels vary: "Start CDS Practice", "Decode PYQs", "Choose your practice", "Attempt PYQs", "Explore PYQs", "See CDS / CAPF papers". Six different verbs for two actions.
- The final CTA hard-codes `paper=gs` and ignores the exam picked in the hero.
- Nothing near the primary CTA says "free, no sign-up needed", even though the FAQ confirms guest practice works.
- The best reason to sign up (your analysis and dashboard are saved) is never shown. Sign-in is presented as a chore ("Login") instead of an unlock.
- There is no sticky mobile CTA. On a 390 px screen, after the hero the next CTA is several screens away.
- There is no social proof (attempt counts, learner feedback). That is acceptable for now, since inventing it would be worse.

**H. Assets worth keeping.**
- FAQ JSON-LD, crawlable closed answers, and `PublicExploreLinks` with live counts.
- `?exam=` URL state with back/reload support, plus the analytics events `landing_view`, `landing_exam_selection` and `landing_practice_intent`.
- Reduced-motion-tested Playwright coverage (`e2e/landing.spec.ts`).
- Honest data discipline: live counts come from the question bank, not from hand-typed numbers.

---

## Part 2: Positioning

### 2.1 The brand idea: "Prepared like an operation"

An officer does not "study". They run a cycle: **gather intel → drill → debrief → plan the next mission**. An IIT engineer measures every step. DP is that cycle, productised.

| Ops term | DP feature | What the learner gets |
|---|---|---|
| **01 Intel** | Decoded PYQs | What UPSC actually asks, by topic, frequency and year |
| **02 Drill** | Topic practice + full mocks on exact UPSC marking | Exam-real pressure, free |
| **03 Debrief** | Post-mock analysis | Where marks leaked, negatives lost, time per question, avoidable errors |
| **04 Command Centre** | Personalised dashboard + mistakes vault | Recurring weak areas, trend, and one clear next action |

The loop closes back on Intel: the dashboard sends you to the PYQs for your weak topic. **This loop becomes the page's signature section and the visual spine of the brand.**

### 2.2 Positioning statement (internal)

> For CDS, CAPF AC, NDA and AFCAT aspirants who prepare on their own, Defence Pathshala is the free preparation system that turns every PYQ and mock into a precise next step. Unlike PDF dumps and score-only test series, every attempt is debriefed and every weak area is tracked, on a method built by an IIT Kanpur graduate who cleared these exams and serves as a BSF Assistant Commandant.

### 2.3 Voice

Calm, precise and specific, like an officer's briefing written by an engineer.
- Use numbers instead of adjectives: "−4.62 marks lost to negatives", not "powerful insights".
- No exclamation marks, no "revolutionary" or "AI-powered" hype, no fake urgency.
- Use short declarative lines. Mono-caps labels (`// 03 DEBRIEF`) carry the ops flavour, so the copy itself does not need to.

### 2.4 Headline options (pick one; A/B test the top two)

1. **"Prepare like an officer. Analyse like an engineer."** (recommended: it says who built DP and how in one line)
2. "Every PYQ decoded. Every mock debriefed."
3. Keep "Crack the Pattern. Master the Exam." as the H1 and move the new line into the subhead. This is the lowest-risk option, but the weakest.

Subhead draft: *"Free PYQ practice, UPSC-pattern mocks and a debrief after every attempt that shows where your marks leaked and what to revise next. Built for CDS, CAPF AC, NDA and AFCAT."*

### 2.5 Canonical credential line (use the same string everywhere)

`Rohit Kumar · IIT Kanpur · UPSC CAPF AC AIR 163 · Assistant Commandant, BSF · CDS written ×4`

---

## Part 3: Visual system ("officer-grade, engineered")

| Token | Proposal | Why |
|---|---|---|
| Ink | Deep navy `#0A1628` (hero, dark bands) | Uniform and command feel; more premium than slate-950 |
| Signal | Existing blue `#2563EB`, data and CTAs only | Keeps continuity with the app |
| Brass | `#C9A227`, under 3% of pixels: rank pips, dividers, the founder seal | Officer insignia accent; this is what makes the page feel premium |
| Field | Off-white `#F7F8FA` light sections, `#E5E7EB` hairlines | Calmer than pure white |
| Status | Existing emerald / amber / rose for correct / skipped / wrong | Matches `MockResult` |
| Type | Geist (UI) + **Geist Mono uppercase** for eyebrows, labels and numbers | Engineered, "ops log" feel; no new font download (already loaded) |
| Motif | Faint 24 px blueprint grid + topographic contour lines on dark bands | Engineering drawing meets military map; pure CSS/SVG, no image weight |
| Shapes | 12 px radius cards, 1 px hairline borders, no heavy drop shadows | Precise, not bubbly |
| Layout | One container `max-w-6xl`, section rhythm `py-20 sm:py-28`, 12-column grid | Fixes the current width chaos |

Add these as `@theme` tokens in `globals.css` (`--color-ink`, `--color-brass`, …) so the dashboard can adopt them later.

---

## Part 4: New page architecture

Every section has one job, one primary CTA, and only real or clearly labelled data.

### S0. Navbar
Transparent over the hero; turns solid with blur after 40 px of scroll. Links: PYQs · Mocks · Debrief · Current Affairs · About. Right side: "Log in" (ghost) + **"Start free"** (solid).

### S1. Hero: split layout (desktop 6/6, mobile stacked)
- **Left:** mono eyebrow `CDS · CAPF AC · NDA · AFCAT`, new H1, subhead, exam segmented control (keep the current behaviour and URL contract), primary **"Start free practice"** plus secondary **"Decode PYQs"**, and a reassurance line: *"Free · No sign-up to start · Sign in to save your debrief"*.
- **Founder bar:** circular uniform photo (`rohit-kumar-circle.png`, already in `public/images`), the canonical credential line, and brass rank pips.
- **Right: the "live debrief" visual.** A coded (HTML/SVG, not an image) composite of a mock result card:
  - a score ring that draws in, with the score counting up;
  - a red "−4.62 lost to negatives" chip;
  - three subject bars filling in;
  - a "Next: revise Modern History — Revolt of 1857" action chip sliding up.
  - It reuses the class names and colours of the real `MockResult` so it is true to the product, and carries a small "Sample attempt" tag. It swaps content when the exam picker changes (CDS GK / CAPF P-I / NDA Maths / AFCAT).

### S2. Proof strip (server-rendered, live)
Four count-up numbers pulled at build/ISR time from the same coverage source as `PublicExploreLinks`: **total PYQs tagged · exam cycles covered · full papers available · DP original mocks**. Plus "Updated <month year>". No hand-typed numbers.

### S3. Intel: the role of PYQs
Heading: **"UPSC repeats itself. We measured how much."**
- **Visual:** an animated year × topic heatmap for the selected exam (reuse the `PyqEvidenceMatrix` data; `charts/TopicHeatmap.tsx` already exists). Cells fade in column by column like a radar sweep.
- Three computed callouts, generated from data rather than written by hand, for example: "Top 10 topics = N% of CDS GK questions since 2020", "Polity asked every cycle", "M questions repeat a concept from an earlier paper".
- A three-step explainer: *Learn the pattern → practise by topic → test under time*. This makes the "role of PYQs" explicit.
- CTA: **"Decode PYQs"**.

### S4. The DP Loop (signature section)
Desktop: a sticky scroll-story with 4 steps on the left (Intel → Drill → Debrief → Command Centre). On the right, a device frame that cross-fades between four coded UI vignettes. A progress rail in brass fills as you scroll, and the last step draws an arrow back to step 1 ("the loop closes").
Mobile: a horizontal snap carousel with the same four cards and no sticky behaviour.

### S5. Debrief: post-mock analysis deep dive
Heading: **"Your mock doesn't end at submit."**
- An interactive tabbed panel with 4 tabs: **Where marks leaked** (subject bars) · **Negative marking** (wrong answers × −0.28/−0.33 = marks lost, shown as a waterfall: raw → negatives → net) · **Time** (seconds per question vs. ideal pace) · **Question map** (the 120-cell green/red/grey grid from `MockResult`).
- Every tab mirrors a real `MockResult` section, labelled "Sample attempt — your report looks exactly like this".
- Side note: "Wrong answers go to your **Mistakes Vault** for re-attempt".
- CTA: **"Take a free full mock"** → `/mock-tests`.

### S6. Command Centre: the personalised dashboard
Heading: **"A dashboard that tells you what to do next, not just your score."**
- A bento grid of 6 coded tiles mirroring real dashboard cards: Next action (large) · Recurring weak areas · Accuracy trend sparkline (draws in) · Continue where you left off · Target exam & year countdown · Mistakes vault count.
- This is the **sign-up hook**: "Sign in with Google to unlock your dashboard. Free." Track it as a separate CTA event.

### S7. Trust: how every answer is verified
A horizontal 4-node timeline: **Official UPSC key → independent AI solve → cross-check with published keys → founder review of every disagreement**, with a branch for "UPSC-cancelled questions: excluded from scoring, offered as labelled DP-adapted questions". This is a distinctive authenticity claim; give it its own section instead of leaving it in the FAQ.

### S8. Built by an officer: founder section
- A large uniform photo with a brass frame and a blueprint grid behind it.
- Four insignia-style credential badges: IIT Kanpur · CAPF AC AIR 163 · Assistant Commandant, BSF · CDS written ×4.
- A 3–4 line first-person note from Rohit ("I built the tool I wished I had…"), with a signature SVG.
- CTA: "Read the full story" → `/about`.
- Rohit must write or approve the note himself; do not ghost-write and ship it.

### S9. Daily arsenal: free resources
Merge Current Affairs (3 cards) and the Library into one compact two-column band with real covers and the latest CA date. It stays on the page but moves down: retention, not first impression.

### S10. Exam coverage matrix
Rows: CDS / CAPF AC / NDA / AFCAT. Columns: papers. Each cell shows `Live` or `Coming soon`, read from `exam-registry.ts` so it can never drift.

### S11. FAQ
Keep the current 8 entries and the JSON-LD. Add two: "What does the post-mock analysis show?" and "What is on my personalised dashboard?".

### S12. Final CTA (exam-aware)
**"Your next mock deserves a debrief."** It uses the hero's selected exam (fixing the `paper=gs` hard-code), with the same two CTAs as the hero.

### S13. Footer
Four grouped columns (Practice · Mocks · Free resources · Company) instead of 17 inline links. Keep every existing href for SEO.

**Mobile sticky CTA:** after the hero scrolls out, show a slim bottom bar "Start free practice →" (respecting the safe-area inset). Hide it when the final CTA is in view.

---

## Part 5: Motion spec

Principle: **motion explains data; it never decorates.** Animate each element once, when it enters the viewport.

| Element | Motion | Timing |
|---|---|---|
| Hero text | Fade + 8 px rise, staggered 60 ms | 400 ms ease-out |
| Score ring | SVG stroke-dashoffset draw + number count-up | 900 ms, starts 300 ms after load |
| Subject bars / sparkline | Width / path draw, staggered | 600 ms |
| Proof numbers | Count-up on viewport enter | 1.2 s, ease-out-expo |
| PYQ heatmap | Column-by-column fade ("radar sweep") | 40 ms per column |
| DP Loop | Scroll-linked progress rail + cross-fade of vignettes | `useScroll` / `useTransform` |
| Cards | Hover lift of 2 px + border goes to signal blue | 150 ms |
| Background | Very slow drift of contour lines (CSS, 60 s loop) | Paused when off-screen |

Implementation rules:
- Use `framer-motion` (already installed) through `LazyMotion` + `domAnimation` and `m.*` components, keeping it under about 20 KB gzip on this route. Use CSS for hovers and the background.
- `useReducedMotion()` and `@media (prefers-reduced-motion: reduce)`: render the final state with no animation. The Playwright suite already runs with `reducedMotion: 'reduce'`, so this is tested.
- All motion is client-only "islands". Text, headings, FAQ and links stay server-rendered for SEO and LCP.
- No layout shift: reserve the height of every animated visual.
- Budget: LCP under 2.0 s on mid-range Android over 4G, CLS under 0.05, home-route JS growth under 40 KB gzip.

---

## Part 6: Authenticity guardrails (non-negotiable)

1. Every number is either computed from the database or registry at build/ISR time, or visibly labelled "Sample attempt". No hand-typed stats; this is why `HeroStats` died.
2. No fabricated testimonials, ratings, "10,000+ students" counters or fake urgency. Add real learner quotes only with consent; the existing `FeedbackCTA` can collect them.
3. Use one canonical credential string, defined once as a constant in `lib/` and imported everywhere.
4. Sample UI must mirror real components. If a field doesn't exist in `MockResult` or the dashboard, it doesn't appear in the demo.
5. Product availability comes from `exam-registry.ts`, never from copy.

---

## Part 7: Conversion and measurement

**CTA vocabulary (only these):** Start free practice (primary) · Decode PYQs · Take a free mock · Unlock your dashboard (sign-in).

**New events** (through the existing `trackLearningEvent`):
- `landing_section_view` with `{section}` (S1–S12, IntersectionObserver, fired once);
- `landing_cta_click` with `{section, cta, exam}`;
- `landing_demo_interact` with `{tab}` for the S5 tabs.

**KPIs** (baseline from 2 weeks before launch, compared 2–4 weeks after):
1. Hero → practice/mock click-through (`landing_practice_intent` / `landing_view`)
2. Landing → sign-in completion
3. Landing → first mock submitted within 7 days
4. Scroll depth reaching S5 (Debrief) and S6 (Dashboard)

If feature flags are available, A/B test headline 1 vs. 3 first.

---

## Part 8: Delivery plan (3 PRs)

**PR 1: Foundation + Hero (P0, about 3–4 days)**
- Brand tokens in `globals.css`, credential constant, the `Section`/`Eyebrow` primitives and the blueprint-grid background.
- New navbar, split hero with the live debrief visual, proof strip with live counts, mobile sticky CTA.
- Reorder: hero → proof → (placeholders for S3–S6) → arsenal → FAQ → CTA.
- Delete the 4 orphaned components.
- Update `e2e/landing.spec.ts`: the H1 text, and the assertion that the Current Affairs region sits immediately after the hero (both intentionally change).

**PR 2: The story sections (P1, about 4–5 days)**
- S3 PYQ intel with computed callouts, S4 DP Loop scroll-story, S5 Debrief tabs, S6 dashboard bento.
- Data helpers for the PYQ callouts, with unit tests on the calculations.

**PR 3: Trust, polish, measurement (P2, about 2–3 days)**
- S7 verification timeline, S8 founder section (needs Rohit's note), S10 coverage matrix, the two new FAQs, an exam-aware final CTA, grouped footer.
- Section and CTA analytics, a Lighthouse pass, the reduced-motion check, and screenshots at 320 / 390 / 1440.

Acceptance for every PR: ESLint + `tsc` pass, `next build` passes, the landing Playwright suite passes at 320/390/1440 with reduced motion, there is no horizontal overflow, the FAQ JSON-LD is intact, and every `PublicExploreLinks` and footer href is preserved.

---

## Part 9: Decisions needed from the founder

1. **Headline:** option 1, 2 or 3 (§2.4)?
2. **Brass accent:** approve `#C9A227` as the officer accent, or stay pure navy/blue?
3. **Debrief demo data:** use a designed "sample attempt", or a real anonymised attempt with consent?
4. **Founder note:** Rohit to write 3–4 lines in his own words for S8.
5. **Uniform photo:** is the BSF-uniform image cleared for prominent hero use?
6. **Testimonials:** are there real, consented learner quotes to add now, or do we leave that section out until they exist?

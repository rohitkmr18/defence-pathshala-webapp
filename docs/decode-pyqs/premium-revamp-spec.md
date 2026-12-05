# Decode PYQs: audit, v2 specification and build plan

Status: proposal (audit run on production while signed in, 5 Dec 2026). Covers `/dashboard/practice` (Practice), `/dashboard/question-bank` (Explore) and the practice session player. Mock debrief screens are out of scope here; they were redesigned with the landing work and are only linked.

Goal: make Decode PYQs feel like the landing page promised: one intelligent workspace that knows your exam, tells you what UPSC repeats, and drops you into the right questions in one click. Same ink and brass brand, same "built by an IITian officer" precision.

---

## 1. Audit (what we saw on production)

Captured at 1440 px and 390 px, signed in. Only Google Analytics was blocked, so the captures are representative.

### 1.1 Cross-cutting

| # | Finding | Impact |
|---|---|---|
| A1 | **Visual language does not match the new landing.** White cards, flat blue, emoji icons (📅 💡 ⏱️), a black "Full Paper" card that matches neither. No ink, brass, blueprint or mono labels. | The product looks less premium than the page that sold it; the brand promise breaks on the first click. |
| A2 | **Three stacked tab rows before any content:** Practice/Explore, then Targeted/Full Paper, then Past UPSC Papers/DP Mock Tests. The sidebar adds two more switchers (CDS·CAPF / NDA / AFCAT and GS / Maths / English). | Up to five toggles describe "what am I practising"; learners cannot tell which one wins. |
| A3 | **Exam chosen twice.** Sidebar says CDS/CAPF; the filter's "Target exam" says CAPF; Explore starts with *no* exam. | Inconsistent state; wasted clicks; Explore looks empty on arrival. |
| A4 | **Nothing personal.** No "continue where you left", weak areas, last accuracy or recommended set, even for a signed-in learner with history. | The landing sells a personalised command centre; the work surface ignores the learner. |
| A5 | **Jargon headings.** "Progressive Practice Configuration", "Intelligence Filters", "Cognitive Rigor". | Reads like an internal tool, not an officer's briefing. |

### 1.2 Practice (targeted)

| # | Finding |
|---|---|
| P1 | Subject chips carry no counts, accuracy or yield, so they give no reason to pick one. |
| P2 | **Taxonomy duplicate:** "Science" and "Science & Technology" both appear for CAPF. |
| P3 | **Count mismatch:** the button says "Start Practice Session 873", the player opens "1 / 100". There is no visible question-count choice (`QuestionCountCard` exists but is not on the page); the session silently caps at 100 (`SessionPageClient.tsx:226`). |
| P4 | Year and cycle refinement, and the useful historical distribution, are collapsed accordions below the fold. |
| P5 | Mobile: the Start button sits after the full subject grid with no sticky action bar; the distribution header wraps across three lines. |
| P6 | Mode choice ("Instant Learning" / "Timed Exam") is a small segmented pill next to the CTA and easy to miss. |

### 1.3 Practice (full paper)

| # | Finding |
|---|---|
| F1 | One paper at a time via exam and year pills; no overview of all papers, no attempted, best-score or in-progress status. |
| F2 | The black card is a one-off style; the "verified subset" notice (good for authenticity) reads as a warning strip. |
| F3 | Past UPSC Papers and DP Mock Tests share a tab, but DP mocks also live at `/mock-tests`; two routes to the same thing. |

### 1.4 Session player

| # | Finding |
|---|---|
| S1 | The persistence banner ("Saving progress…") permanently occupies the top of the screen; it should be a quiet status chip. |
| S2 | Plain card; no session timer in instant mode, no bookmark/flag, no keyboard hints (1-4, Enter, arrows). |
| S3 | Tags (subject > topic > subtopic) and the source line ("Q1 · CAPF-AC 2025") are good; keep them. |
| S4 | No "why this question matters" signal (how often the topic recurs) — the core Decode idea is missing at question level. |

### 1.5 Explore

| # | Finding |
|---|---|
| E1 | **Empty on arrival:** "No exams" selected; the learner must click before seeing anything. |
| E2 | **Blank chart:** "Where the PYQs are concentrated" renders a large empty box above its legend in the capture (chart not drawn, or drawn only after scroll). Needs a fix or replacement. |
| E3 | 3,800 px single column; the view tabs (All Insights / Heatmaps / Difficulty / Patterns) sit mid-page after the content they filter. |
| E4 | **No year × subject heatmap** — the most persuasive visual, already built for the landing, is missing where it matters most. |
| E5 | Insights do not lead to action: subject cards say "Explore Topics", but practising a hot topic needs a trip back to Practice and re-filtering. Only one generic CTA at the very bottom. |
| E6 | **Authenticity risk:** the difficulty card says "Categorized by UPSC historical candidate success rates". We do not have UPSC success-rate data; the copy must describe how difficulty is actually tagged. |
| E7 | Pattern rows (statement combos, match-the-following) are useful but the advice strings repeat ("Check Statement 1 first…" three times). |

---

## 2. v2 specification

### 2.1 Information architecture

One workspace, **Decode PYQs**, with two views that share one state:

- **Decode** (was Explore): what UPSC asks, ranked and visual.
- **Drill** (was Practice): build a set and start.

Rules:
1. **One exam and paper source of truth:** the sidebar exam mode and paper tab. Remove the in-page "Target exam" picker; keep CDS+CAPF combined only as an explicit "Both GS papers" option inside Decode.
2. **Full Paper moves to its own row of cards** inside Drill ("Full papers" section), not a top-level mode toggle. DP mocks link out to `/mock-tests` (one home for mocks).
3. URL holds the state (`exam`, `paper`, `subjects`, `topics`, `years`, `view`), so every insight is a shareable deep link and Back works.
4. Every insight has a **"Drill this"** action that opens Drill with that filter preset: subject, topic, year range or pattern.

### 2.2 Shared shell (both views)

- Page header on ink with blueprint grid, matching the landing: mono eyebrow (`// DECODE PYQS · CDS GK`), title, live counts (PYQs · years · topics) from the same data as today.
- **Command strip** (signed in): Continue last session · weakest subject (accuracy, link) · questions solved this week · streak. Signed out: one line, "Sign in to track accuracy per topic", no wall.
- View switch Decode | Drill as a single segmented control with a sliding pill (CSS, as on the landing).
- Brass is used only for "high-yield" and the primary action; blue stays for links and selection.

### 2.3 Decode view (Explore v2)

Opens already filtered to the sidebar exam and paper, all years.

1. **Recurrence heatmap** (year × subject, the landing component promoted): cells clickable → Drill preset `subject + year`. Exam tabs follow the sidebar.
2. **High-yield topics table:** topic, subject, questions, years asked (n/N), last asked, trend arrow, and for signed-in learners *your accuracy*. Sort and filter (high-yield / recurring / every year). Row action: **Drill**.
3. **Subject cards** keep the yield tiers, with a mini sparkline across years and your accuracy ring; card action: Drill subject, Expand topics.
4. **Paper anatomy** (replaces the blank pie and the long bars): one compact panel with difficulty split, question formats (statement / match / sequence) and cognitive depth as stacked bars. Each format row has a **"Drill this format"** action and one distinct tip.
5. Filters live in a slim sticky bar: years (range slider), cycle, subject multi-select, search. Active filters show as removable chips.
6. Copy fix (E6): "Difficulty is tagged by Defence Pathshala from solution steps and option design" (or the true method), never UPSC success rates.

### 2.4 Drill view (Practice v2)

Layout: builder on the left, live **set preview** on the right (desktop); stacked with a sticky action bar on mobile.

1. **Quick starts** (top row, signed in): Continue session · Fix weak areas (auto-set from your lowest-accuracy topics) · High-yield 25 · Mistakes Vault · Random 10. Signed out: High-yield 25, Random 10, Last year's paper.
2. **Builder:**
   - Subjects as chips **with counts** and, if signed in, accuracy dots.
   - Topics appear inline once subjects are chosen (searchable), each with question count and "asked n/N years".
   - Years as a range plus cycle; status filters: Unattempted / Wrong before / Bookmarked.
   - **Question count** stepper (10 / 25 / 50 / 100 / All) shown explicitly; the CTA shows the exact number that will load (fixes P3).
   - Mode as two clear cards: **Learn** (instant feedback, explanations) vs **Exam** (timed, negative marking per registry scheme, debrief at end).
3. **Set preview:** total, estimated time, subject mix bar, difficulty mix, years covered, and the expected marks at stake under the exam's scheme.
4. **Full papers** section: grid of paper cards (exam · year · cycle) with status: Not attempted / In progress (resume) / Best score. The verification notice becomes a small "Verified: 123 of 125" badge with a tooltip.
5. Taxonomy fix (P2): merge "Science" into "Science & Technology" at the data or display layer.

### 2.5 Session player v2

- Top bar: back, set name, progress (n / total), timer (exam mode, optional stopwatch in learn mode), question grid, and a small save-status dot replacing the banner (S1).
- Question card: tags and source kept; add a **recurrence chip** ("Asked in 5 of 7 years") and bookmark/flag.
- Options with keyboard shortcuts (1-4 / A-D, Enter to confirm, ←/→ to navigate) and a one-time hint.
- Learn mode reveal: correct answer, explanation, "why each option is wrong", topic recurrence, and **Next similar question** or **Add to Mistakes Vault**.
- End of set: compact debrief (accuracy, marks under the scheme, weakest topic) linking to the full debrief and a "Drill weakest topic" quick start.

### 2.6 Motion, states, accessibility, performance

- Motion: same `MotionProvider`, CSS entrances (hydration-safe), heatmap cells fade in once, count-ups only on first view, all off under reduced motion.
- States: skeletons matching the final layout; empty states that suggest an action; error states keep the filter and offer Retry.
- Accessibility: every chip a real button with `aria-pressed`; heatmap a table with captions; keyboard paths for the full builder and player; contrast AA on ink.
- Performance: server-render the Decode data (already cached hourly) so the page paints with numbers; lazy-load charts below the fold; keep LCP under 2.5 s on 4G mobile. The audit saw 9-11 s until network idle from a cloud browser; measure real LCP before and after Phase 1.

### 2.7 Measurement

Events (extend `trackLearningEvent`): `decode_view`, `decode_drill_click {source: heatmap|topic|subject|format}`, `drill_quickstart {kind}`, `drill_start {count, mode, filters}`, `player_shortcut_used`, `session_complete`. Success: more sessions started per Decode visit, more sessions completed, fewer filter resets.

---

## 3. Build plan

Phased so each phase ships on its own, behind no flags, with tests. Every phase reuses the landing's tokens and components, so the cost stays small.

| Phase | Scope | Main files | Size |
|---|---|---|---|
| **0. Quick fixes** (ship first) | P3 count mismatch + count stepper; E1 default exam; E2 blank chart; E6 copy; P2 Science merge; S1 save chip | `PracticePageClient.tsx`, `SessionPageClient.tsx`, `QuestionBankExplorer.tsx`, `DifficultyVisualizer.tsx`, `PracticePersistenceStatus.tsx` | S |
| **1. Shell + IA** | Ink header, command strip, Decode/Drill switch, single exam source, URL state | `app/dashboard/practice/page.tsx`, `question-bank/page.tsx`, `DecodePyqTabs.tsx`, new `components/decode/*` | M |
| **2. Decode view** | Heatmap (reuse landing `buildHeatmap`), high-yield topics table, subject cards with sparkline, paper anatomy, sticky filter bar, Drill-this links | split `QuestionBankExplorer.tsx` (658 lines) into `components/decode/*`; `lib/home-insights.ts` helpers | M-L |
| **3. Drill view** | Quick starts, builder with counts, topic picker, status filters, set preview, mode cards, full-paper grid with status | split `PracticeFilters.tsx` (831) and `FullPaperHero.tsx` (871); APIs `api/practice/count`, `distribution` | L |
| **4. Player v2** | Top bar, recurrence chip, bookmark/flag, shortcuts, richer reveal, end-of-set debrief | `components/practice/player/*` | M |
| **5. Polish** | Motion, skeletons, a11y pass, mobile sticky bars, performance, events | all of the above | S-M |

How each phase is done and checked:
- Data stays where it is (`v_dp_question_intelligence_v2`, live-paper scope enforced by `paper_scope.test.mjs`); personal stats come from existing attempt tables, read server-side.
- Each phase: tsc + eslint, unit tests for new data helpers, a Playwright spec per view at 390 and 1440 px (synthetic fixture), and a check on the Vercel preview against production data.
- One PR per phase; each merged only after CI is green.

Credit-saving approach: Phase 0 first (biggest user impact for the least work), then 1-2 in one PR, then 3, then 4-5. Screenshots taken only at the end of each phase, at two widths.

### Decisions needed from you

1. **Names:** keep "Practice / Explore", or rename to **"Drill / Decode"** (matches the landing's loop)?
2. **Full papers:** keep DP mocks inside Decode PYQs as a link-out only (recommended), or keep the tab?
3. **Signed-out access to Decode:** fully open (recommended for SEO and conversion) or partly gated?
4. **Difficulty method:** how is difficulty actually tagged today, so the copy states it truthfully?

# Defence Pathshala premium web app: audit and master plan

Status: proposal, 5 Dec 2026. Production audit signed in (desktop 1440 px, mobile 390 px) of every learner-facing route. The Decode PYQs detail lives in `docs/decode-pyqs/premium-revamp-spec.md`; this plan folds it in.

Decisions already made: **Drill / Decode** naming; DP mocks are a link-out from Decode PYQs (one mocks hub); Decode is **fully open** to signed-out visitors; difficulty copy states the real method (DP's ESAC model, see 1.6).

---

## 1. Audit

### 1.1 Shell and navigation (the biggest premium gap)

| # | Finding |
|---|---|
| N1 | **Two different shells for a signed-in learner.** Dashboard, Decode PYQs, Current Affairs, Library and About show the sidebar; Mock Tests, Exams, Learn, PYQ archive pages and the AFCAT dashboard switch to the public header. The product "jumps" between apps. |
| N2 | **Three visual languages:** dark navy hero cards (dashboard), plain white cards with flat blue (most pages), and the AFCAT pages' own style. The landing's ink, brass and blueprint system exists only on the home page. |
| N3 | **Sidebar top is crowded:** exam mode (CDS·CAPF / NDA / AFCAT) and paper (GS / Maths / English) take the first 150 px before any destination. The brand reads "PYQ Intelligence", not Defence Pathshala. |
| N4 | **Missing destinations:** Mistakes Vault and Learn are not in the sidebar; Mistakes is reachable only from the dashboard. |
| N5 | Profile shows the email handle ("rohiitk18") and two buttons (Edit target exams, Sign out) permanently; a compact account menu is the norm. |
| N6 | ~~`/onboarding` lands on `/afcat/dashboard` after an AFCAT visit.~~ Checked: intended. The server sends completed learners to `/dashboard`, and the remembered AFCAT mode keeps "Home" inside AFCAT. No change. |
| N7 | Mobile: hamburger only (bottom bar removed in #249). The drawer copies the desktop sidebar, including both switchers; there is no quick access to Continue or Decode. |

### 1.2 Dashboard (Command Centre)

| # | Finding |
|---|---|
| D1 | Hero greets with a truncated name ("Roh.") and a **CDS · General Studies** badge while the next move is **CAPF-AC** practice: header and recommendation disagree. |
| D2 | "Next best move" is simply the latest open session (here a 0/100 session), not a recommendation from weak areas, mocks or schedule. |
| D3 | **Misleading labels:** "Attempts 13 · All saved answers" counts answers, not attempts; "Score so far 67.7%" next to "Accuracy 77%" confuses two different measures. |
| D4 | Session list is cluttered with abandoned sessions ("In progress · 0 correct · 0 incorrect" ×3); there is no "discard" or auto-expiry. |
| D5 | Mock analytics overclaims on thin data: 1 mock with 1 question answered shows "Accuracy trend: Stable", "No recurring weak topics… coverage is uniform", "Recoverable upside +0". Needs minimum-evidence rules like the weak-areas card already has. |
| D6 | Two sections both titled "Preparation Snapshot"; long single column (2,400 px) with the most useful thing (weak areas) mid-page. |
| D7 | Good foundations to keep: the evidence rule for weak areas ("at least three attempts"), canonical saved attempts, resume links. |

### 1.3 Decode PYQs

See `docs/decode-pyqs/premium-revamp-spec.md`, section 1. In short: 5 stacked toggles, no personalisation, a session count mismatch (873 vs 100), an empty Explore on arrival, a blank chart, an untrue difficulty claim, a duplicate "Science" subject and no heatmap or "drill this" links.

### 1.4 Mock tests

| # | Finding |
|---|---|
| M1 | `/mock-tests` is a plain public page even when signed in: no status per mock (not started / in progress / best score), no link to past debriefs. |
| M2 | Mock routes are split by exam (`/mock/cds-gk`, `/mock/cds-english`, `/mock/capf-p1`, `/afcat/...`) with separate AFCAT dashboard and lab; the learner has no single "My mocks" view. |
| M3 | The dashboard promotes "Start a DP Mock" (CDS) regardless of the learner's exam mode. |

### 1.5 Content (Current Affairs, Library, Learn, Exams, PYQ archive, About)

| # | Finding |
|---|---|
| C1 | Current Affairs and Library are the strongest pages (clear cards, capsule hero, eBook covers); they need the shared shell and type scale, not a rebuild. |
| C2 | Learn has one article on a near-empty page; it should be a section inside Library/Resources until there is more content. |
| C3 | Exams and `/pyqs/*` archive pages are long SEO pages in the public style; fine for search, but signed-in learners should see them inside the app shell with "Drill" links. |
| C4 | About uses superlatives and unverifiable claims ("India's Definitive Defence Academy", "AI-powered", "next-generation") and an old visual style; the landing founder story already says it better. |

### 1.6 Authenticity note (difficulty)

Difficulty in the data is DP's **ESAC model**: `difficulty = 0.30·E + 0.20·(100−S) + 0.25·(100−A) + 0.25·C`, where E is expected knowledge, S source accessibility, A accessibility in preparation and C cognitive complexity; Easy ≤ 20, Moderate ≤ 50, Hard above (see `scripts/enrich-pyq-2021-esac.sql` and the release migrations). Copy everywhere must say "Difficulty: DP ESAC model (knowledge, source, preparation access, cognitive load)", never "UPSC success rates".

---

## 2. Target experience (one product, one look)

**Principle:** the app is an officer's operations room. Ink and brass for command surfaces, white field cards for work, mono "ops log" labels, numbers always computed and honest, every insight one click from action.

### 2.1 One app shell (signed in, every route)

- **Top bar:** logo (Defence Pathshala), **exam switcher** as a compact pill menu (CDS · CAPF · NDA · AFCAT, with paper as a sub-choice where relevant), global search (questions, topics, CA, eBooks), streak, account menu (name, target exams, settings, sign out).
- **Sidebar (desktop), grouped:**
  - **Train:** Command Centre (dashboard) · Decode · Drill · Mocks · Mistakes Vault
  - **Read:** Current Affairs · Library (eBooks, capsules, Learn articles)
  - **Account:** About · Help (bottom)
- **Mobile:** top bar + a 4-item bottom bar (Home · Decode · Drill · Mocks) with "More" opening the drawer; the drawer holds the same groups without the duplicated switchers.
- Signed-out visitors keep the landing nav and footer on public pages; Decode is fully usable signed out.

### 2.2 Design system (built once, used everywhere)

Tokens already in `globals.css` (ink, brass, field, blueprint, contour, dp-rise). Add a small kit in `components/ui/`: `PageHeader` (ink band with eyebrow, title, live stats), `Card`, `StatTile`, `Chip`/`ChipGroup` (`aria-pressed`), `Segmented`, `DataTable`, `Heatmap`, `Sparkline`, `EmptyState`, `Skeleton`, `StickyActionBar`, `Badge` (verified, high-yield). Remove emoji icons; lucide only.

### 2.3 Page targets

| Page | v2 in one line |
|---|---|
| Command Centre | Ink header with honest stats (questions answered, accuracy, net marks, time); **one recommended next action** chosen from weak topics → pending mock → resume → new drill; weak-areas and accuracy trend side by side; sessions list with Resume/Discard and auto-archiving of empty sessions; mock panel that shows evidence thresholds instead of overclaiming. |
| Decode | Heatmap, high-yield topic table, subject cards with sparklines, paper anatomy, "Drill this" everywhere (spec §2.3). |
| Drill | Quick starts, builder with counts and accuracy, explicit question count, set preview, Learn/Exam mode cards, full-paper grid with status (spec §2.4). |
| Player | Slim top bar, save dot, recurrence chip, bookmark, shortcuts, richer reveal, end-of-set debrief (spec §2.5). |
| Mocks | One hub for all exams with status per mock (start / resume / best score / view debrief), filtered by exam mode; AFCAT dashboard folds into it. |
| Mistakes Vault | Grouped by subject and topic with counts, "re-drill all wrong in topic", resolved history. |
| Current Affairs, Library | Shared shell, PageHeader, consistent cards; Learn articles become a Library tab. |
| Exams, PYQ archive, About | Public template restyle; About reuses the landing founder story and drops unverifiable superlatives. |

### 2.4 Rules that make it feel premium

1. Every number is computed and shows its basis on hover ("based on 13 answers").
2. Minimum-evidence rule for every insight (weak areas already does this; extend to mock trend, recurring weak topics, recoverable marks).
3. Every insight ends in an action (Drill, Resume, Review).
4. Hydration-safe motion, skeletons that match layouts, AA contrast, keyboard paths, LCP < 2.5 s.

---

## 3. Master plan: five PRs

Ordered for maximum visible impact per step; each PR is independently shippable, CI-green, previewed on Vercel and screenshot-checked at 390 and 1440 px only at the end.

| Step | PR | Scope | Why this order |
|---|---|---|---|
| **1** | **Foundation + shell + quick fixes** | UI kit (§2.2); single signed-in AppShell on every learner route (N1, N2); new grouped sidebar, top bar exam switcher, account menu, mobile bottom bar (N3–N5, N7); onboarding redirect (N6); quick fixes: dashboard labels and name (D1, D3), Decode quick fixes (873/100 count, empty Explore, blank chart, ESAC copy, Science merge, save chip) | Everything after reuses the kit and shell; the whole app immediately looks like one product. |
| **2** | **Command Centre + Mistakes Vault** | D2 recommendation engine (rules over existing data), D4 session hygiene, D5 evidence thresholds, D6 layout; Mistakes grouping and re-drill | The dashboard is the daily landing for signed-in users. |
| **3** | **Decode + Drill + Player** | Spec phases 1–5 (Drill/Decode naming, URL state, heatmap, topic table, builder, set preview, full-paper grid, player v2) | Core product value; biggest build. |
| **4** | **Mocks hub** | One `/mock-tests` hub with per-mock status for signed-in users, exam-mode filtering, AFCAT dashboard merged, consistent debrief entry | Depends on the shell and kit; reuses landing debrief visuals. |
| **5** | **Content restyle** | Current Affairs, Library (+ Learn tab), Exams, PYQ archive, About on shared templates; copy honesty pass | Mostly template-level; cheap once the kit exists. |

### How it is built (and kept cheap)

- **Reuse first:** landing components (`buildHeatmap`, `ProtectedPortrait`, motion utilities, `dp-*` utilities), the existing APIs and the cached data loaders. No new backend tables except, if needed in step 2, a nullable `archived_at` on practice sessions (one migration).
- **Split the giant files as we touch them** (`PracticeFilters` 831 lines, `FullPaperHero` 871, `QuestionBankExplorer` 658) into focused components under `components/decode/`, `components/drill/`, `components/command/`.
- **Guards kept:** live-paper scope test, analytics events (extend `trackLearningEvent`), existing Playwright suites plus one spec per new view.
- **Verification per PR:** tsc, eslint (changed files), unit tests for new data helpers, Playwright at 390 and 1440 px on the synthetic fixture, a signed-in check on the Vercel preview, then merge on green CI.

### Decisions (5 Dec 2026)

1. **Name:** the dashboard and account menu use the profile name; it is editable in "Profile & targets".
2. **Empty sessions:** sessions with no answers are hidden from the dashboard list after 24 hours, and every listed session gets a Discard action. No schema change.
3. **Mobile bottom bar:** back, with 4 items: Home · Decode · Drill · Mocks.
4. **Data fix (done 5 Dec 2026):** the 2 CAPF-AC questions tagged "Science" (CAPF_2025_P1_098, CAPF_2026_P1_103) now read "Science & Technology" in `questions.subject`.
5. **Previews use the staging Supabase project**, so a signed-in preview shows a staging account, not production history. The dashboard reads the same `user_attempts` and `practice_sessions` rows as before; nothing is migrated or deleted.

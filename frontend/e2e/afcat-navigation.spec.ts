import { test, expect } from "@playwright/test";

// Run with playwright.config.ts and its local question-bank upstream. The separate
// production-build AFCAT history suite intentionally has no PYQ data source.
test("Dashboard AFCAT tab opens its Command Centre; Drill and Decode only offer PYQ exams", async ({ page }) => {
  await page.route("**/api/afcat/tests", r => r.fulfill({ json: { tests: [] } }));
  await page.route("**/api/afcat/dashboard", r => r.fulfill({ json: {
    inProgress: { sessionId: "saved-afcat", title: "AFCAT Full Mock 02" },
    bestScore: 120, averageScore: 120,
    attempts: [{ sessionId: "afcat-result", title: "AFCAT Full Mock 01", status: "SUBMITTED",
      score: 120, maxMarks: 300, correct: 45, incorrect: 15, unanswered: 40, completedAt: "2026-12-01T12:00:00Z" }],
  } }));

  await page.goto("/dashboard");
  const examTabs = page.getByRole("navigation", { name: "Exam", exact: true });
  const mobileNav = page.getByRole("navigation", { name: "Quick navigation" });
  await examTabs.getByRole("link", { name: "AFCAT", exact: true }).click();
  await expect(page).toHaveURL(/\/afcat\/dashboard$/);
  await expect(page.getByRole("heading", { name: "Your AFCAT dashboard" })).toBeVisible();
  await expect(examTabs.getByRole("link", { name: "AFCAT", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(mobileNav.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");
  await expect(mobileNav.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/afcat/dashboard");
  await expect(mobileNav.getByRole("link", { name: "Mocks" })).not.toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("link", { name: /Resume saved attempt/ })).toHaveAttribute("href", "/afcat/lab?session=saved-afcat");
  await expect(page.getByRole("heading", { name: "Your saved AFCAT results" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Full Mocks", exact: true })).toHaveAttribute("href", "/mock-tests?exam=AFCAT#available-mocks");
  await expect(page.locator('dl[aria-label="AFCAT progress summary"]')).toContainText("75%");
  await expect(page.getByRole("navigation", { name: "Paper", exact: true })).toHaveCount(0);

  await examTabs.getByRole("link", { name: "NDA", exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard(?:\?paper=nda-[^&]+)?$/);
  for (const [tab, path] of [["Drill", "/dashboard/practice"], ["Decode", "/dashboard/question-bank"]]) {
    await mobileNav.getByRole("link", { name: tab, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}(?:\\?|$)`));
    // Drill restores its filters on load and then normalizes its own URL.
    // Wait for that state before testing the next user navigation.
    if (tab === "Drill") await expect(page).toHaveURL(url => url.searchParams.get("filter_format") === "v2");
    await expect(examTabs.getByRole("link", { name: "NDA", exact: true })).toBeVisible();
    await expect(examTabs.getByRole("link", { name: /CDS/ })).toBeVisible();
    await expect(examTabs.getByRole("link", { name: "AFCAT", exact: true })).toHaveCount(0);
  }
});

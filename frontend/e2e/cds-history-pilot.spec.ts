import { test, expect } from "@playwright/test";

const upstream = "http://127.0.0.1:4547/__qa";
const landing = "/pyqs/cds/history";
const userId = "22222222-2222-4222-a222-222222222222";

test("CDS History offers full guest sets, then resumes the completed set after sign-in", async ({ page, request, context }) => {
  await request.post(upstream, { data: { historyPilot: true } });
  await page.goto(landing);
  const starter = page.getByRole("region", { name: "Practise CDS History" });
  await expect(starter.getByText(/CDS · 2026 · II · General Knowledge/)).toBeVisible();
  await expect(starter.getByText(/Synthetic History question 1:/)).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/pyqs\/cds\/history$/);
  await expect(page.locator("#subject-questions")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  for (const size of [100, 50, 25]) {
    const link = starter.getByRole("link", { name: `${size} questions` });
    const path = await link.getAttribute("href");
    const query = new URL(path!, page.url()).searchParams;
    expect(query.get("limit")).toBe(String(size));
    expect(query.get("origin")).toBe("seo_cds_history");
    expect(query.get("returnTo")).toBe(landing);
    const response = page.waitForResponse(r => r.url().includes("/api/practice/questions?") && new URL(r.url()).searchParams.get("limit") === String(size));
    await link.click();
    const payload = await (await response).json();
    expect(payload.questions).toHaveLength(size);
    expect(payload.questions.every((q: { subject: string; exam: string }) => q.subject === "History" && q.exam === "CDS")).toBe(true);
    await expect(page.getByRole("link", { name: "Back to CDS History" })).toHaveAttribute("href", landing);
    await expect(page.getByText("Guest practice · progress stays on this device.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Save my progress", exact: true })).toHaveCount(0);
    await expect(page.getByRole("status").getByRole("link", { name: "Log in" })).toHaveCount(0);
    if (size !== 25) await page.goto(landing);
  }

  await page.getByRole("radio", { name: "B Two" }).click();
  await page.getByRole("button", { name: "Check Answer" }).click();
  await expect(page.getByText("Synthetic answer explanation: two is B.")).toBeVisible();
  await page.getByRole("button", { name: "Next Question" }).click();
  for (let i = 0; i < 23; i++) await page.getByRole("button", { name: "Skip Question", exact: true }).click();
  await page.getByRole("button", { name: "Skip & Finish" }).click();

  const save = page.getByRole("link", { name: "Save my progress", exact: true });
  await expect(save).toBeVisible();
  await save.click();
  await expect(page).toHaveURL(/\/auth\/login\?/);
  const next = new URL(page.url()).searchParams.get("next")!;
  const claim = new URL(next, page.url());
  expect(claim.searchParams.get("claim")).toBe("1");
  expect(claim.searchParams.get("session_id")).toMatch(/^sess_/);
  expect((await (await request.get(upstream)).json()).sessions).toHaveLength(0);

  const encode = (obj: object) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const token = `${encode({ alg: "HS256", typ: "JWT" })}.${encode({ sub: userId, exp: 4102444800, aud: "authenticated", role: "authenticated" })}.synthetic`;
  const session = { access_token: token, refresh_token: "synthetic", expires_at: 4102444800,
    expires_in: 3600, token_type: "bearer", user: { id: userId, user_metadata: {} } };
  await context.addCookies([{ name: "sb-127-auth-token", value: `base64-${Buffer.from(JSON.stringify(session)).toString("base64url")}`,
    domain: "127.0.0.1", path: "/" }]);
  await request.post(upstream, { data: { historyPilot: true, complete: false } });
  await page.goto("/auth/continue?next=" + encodeURIComponent(next));
  await expect(page).toHaveURL(/\/onboarding\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe(next);

  await request.post(upstream, { data: { historyPilot: true, complete: true } });
  await page.route("**/api/practice/finalize", r => r.fulfill({ status: 503, json: { error: "Synthetic interruption" } }));
  await page.goto("/auth/continue?next=" + encodeURIComponent(next));
  await expect(page.getByRole("button", { name: "Retry saving" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Save my progress", exact: true })).toHaveCount(0);
  await page.unroute("**/api/practice/finalize");
  await page.getByRole("button", { name: "Retry saving" }).click();
  await expect(page.getByText("Saved to your account")).toBeVisible();
  await expect(page).toHaveURL(u => u.searchParams.get("analysis") === "true" && !u.searchParams.has("claim"));
  const hosted = await (await request.get(upstream)).json();
  expect(hosted.sessions).toHaveLength(1);
  expect(hosted.sessions[0]).toMatchObject({ user_id: userId, total_questions: 25, correct_count: 1, is_completed: true });
  expect(hosted.attempts).toHaveLength(1);
  expect(hosted.attempts[0]).toMatchObject({ selected_option: "B", is_correct: true, user_id: userId });
});

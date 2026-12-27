import { test, expect } from "@playwright/test";

const drill = "/dashboard/practice/session?filter_format=v2&exam=CDS&subject=History&topic=Modern+History&limit=10&mode=attempt&origin=home";

test("guest mobile drill puts the targeted CTA inside Next Best Move and records actual visibility", async ({ page, request }) => {
  await request.post("http://127.0.0.1:4547/__qa", { data: {} });
  // Fixture inventory only. No real wallet, user or spending calls.
  await page.route("**/api/sectionals", route => route.fulfill({
    status: 401,
    json: { order: [{ exam: "CDS", subject: "History", topic: "Modern History", kind: "topic" }] },
  }));
  await page.goto(drill);
  await page.getByRole("radio", { name: "A One" }).click();
  await page.getByRole("button", { name: "Next Question" }).click();
  await page.getByRole("radio", { name: "A One" }).click();
  await page.getByRole("button", { name: "Toggle Question Navigator" }).click();
  await page.getByRole("button", { name: "Question 10", exact: true }).click();
  await page.getByRole("button", { name: "Skip & Finish" }).click();
  const offer = page.getByRole("region", { name: "Targeted sectional recommendation" });
  const cta = offer.getByRole("link", { name: /Check 25-question set.*10 coins/ });
  await expect(offer).toHaveCount(1);
  const nextMove = page.getByRole("heading", { name: "Revise Modern History first" });
  await expect(nextMove).toBeVisible();
  expect(await nextMove.evaluate(heading => heading.parentElement?.querySelector('[aria-label="Targeted sectional recommendation"]') !== null)).toBe(true);
  const href = await cta.getAttribute("href");
  const intent = JSON.parse(new URL(href!, page.url()).searchParams.get("intent")!);
  expect(intent).toMatchObject({ kind: "sectional", exam: "CDS", subject: "History", topic: "Modern History", count: 25 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  const events = () => page.evaluate(() => ((window as unknown as { dataLayer?: IArguments[] }).dataLayer ?? []).map(a => Array.from(a)).filter(a => typeof a[1] === "string" && a[1].startsWith("sectional_recommendation_")).map(a => a[1]));
  await expect.poll(events).toContain("sectional_recommendation_eligible");
  await cta.scrollIntoViewIfNeeded();
  await expect.poll(events).toContain("sectional_recommendation_shown");
  expect((await events()).filter(e => e === "sectional_recommendation_shown")).toHaveLength(1);
  expect(await events()).not.toContain("sectional_recommendation_started");
  expect((await (await request.get("http://127.0.0.1:4547/__qa")).json()).sessions).toHaveLength(0);
});

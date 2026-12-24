import { expect, test } from "@playwright/test";

test("premium mock CTA has a thicker border and no decorative motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/?exam=cds");
  const cta = page.getByRole("link", { name: "Premium Mock Tests", exact: true }).first();
  await expect(cta).toBeVisible();
  await expect(cta).toHaveCSS("border-top-width", "2px");
  await expect(cta).toHaveCSS("border-right-width", "2px");
  expect(await cta.evaluate((node) => ["::before", "::after"].map((pseudo) =>
    getComputedStyle(node, pseudo).content))).toEqual(["none", "none"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

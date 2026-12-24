import { expect, test } from "@playwright/test";

test("free mock CTA is a plain full-width button on a phone, with no decorative motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const cta = page.getByRole("link", { name: "Take a free CDS mock", exact: true });
  await expect(cta).toBeVisible();
  expect((await cta.boundingBox())!.width).toBeGreaterThan(340);
  await expect(cta).toHaveCSS("animation-name", "none");
  expect(await cta.evaluate((node) => ["::before", "::after"].map((pseudo) =>
    getComputedStyle(node, pseudo).content))).toEqual(["none", "none"]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

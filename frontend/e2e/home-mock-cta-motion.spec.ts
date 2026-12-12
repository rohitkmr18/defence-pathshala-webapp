import { expect, test } from "@playwright/test";

test("premium mock CTA moves a dot and arrow along its border without a text sweep", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const cta = page.getByRole("link", { name: "Premium Mock Tests", exact: true }).first();
  await expect(cta).toBeVisible();
  const track = await cta.evaluate((node) => {
    const dot = getComputedStyle(node, "::before");
    const arrow = getComputedStyle(node, "::after");
    const animations = node.getAnimations({ subtree: true }).filter((a): a is CSSAnimation =>
      a instanceof CSSAnimation && /mock(?:Dot|Arrow)Orbit/.test(a.animationName));
    for (const a of animations) { a.pause(); a.currentTime = 600; }
    const start = [dot.offsetDistance, arrow.offsetDistance];
    for (const a of animations) a.currentTime = 1650;
    return {
      animations: animations.length, path: dot.offsetPath, arrow: arrow.clipPath,
      start, later: [dot.offsetDistance, arrow.offsetDistance],
    };
  });
  expect(track.animations).toBe(2);
  expect(track.path).toContain("inset");
  expect(track.arrow).toContain("polygon");
  expect(track.start[0]).not.toBe(track.later[0]);
  expect(track.start[1]).not.toBe(track.later[1]);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => cta.evaluate((node) => getComputedStyle(node, "::before").animationName)).toBe("none");
  expect(await cta.evaluate((node) => getComputedStyle(node, "::after").animationName)).toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

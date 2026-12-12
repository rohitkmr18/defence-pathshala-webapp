import { expect, test } from "@playwright/test";

test("premium mock CTA moves only a dot along its border without a text sweep", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const cta = page.getByRole("link", { name: "Premium Mock Tests", exact: true }).first();
  await expect(cta).toBeVisible();
  const track = await cta.evaluate((node) => {
    const dot = getComputedStyle(node, "::before");
    const after = getComputedStyle(node, "::after");
    const animations = node.getAnimations({ subtree: true }).filter((a): a is CSSAnimation =>
      a instanceof CSSAnimation && /mockDotOrbit/.test(a.animationName));
    for (const a of animations) { a.pause(); a.currentTime = 600; }
    const start = dot.offsetDistance;
    for (const a of animations) a.currentTime = 1650;
    return {
      animations: animations.length, path: dot.offsetPath, after: after.content,
      start, later: dot.offsetDistance,
    };
  });
  expect(track.animations).toBe(1);
  expect(track.path).toContain("inset");
  expect(track.after).toBe("none");
  expect(track.start).not.toBe(track.later);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => cta.evaluate((node) => getComputedStyle(node, "::before").animationName)).toBe("none");
  expect(await cta.evaluate((node) => getComputedStyle(node, "::after").animationName)).toBe("none");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

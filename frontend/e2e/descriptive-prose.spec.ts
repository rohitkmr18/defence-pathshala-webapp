import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1440]) {
  test(`descriptions justify without restyling headings or controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    // The homepage and the About page set short left-aligned lines, so nothing on them is justified.
    for (const path of ["/", "/about"]) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(await page.evaluate(() => [...document.querySelectorAll("main *")].filter((n) => getComputedStyle(n).textAlign === "justify").length)).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }

    await page.goto("/exams/nda");
    const description = page.locator("main p.dp-description").first();
    await expect(description).toHaveCSS("text-align", "justify");
    await expect(description).toHaveCSS("text-align-last", "start");
    await expect(description).toHaveCSS("hyphens", "none");
    await expect(description).toHaveCSS("word-break", "normal");
    await expect(description).toHaveCSS("overflow-wrap", "normal");
    const wordLines = await description.evaluate((node) => {
      const probe = document.createElement("p");
      probe.className = node.className;
      probe.textContent = "Improve performance today";
      probe.style.cssText = "font:16px monospace; inline-size:120px; padding:0; margin:0";
      document.body.append(probe);
      const range = document.createRange();
      range.setStart(probe.firstChild!, 8);
      range.setEnd(probe.firstChild!, 19);
      const rects = range.getClientRects().length;
      probe.remove();
      return rects;
    });
    expect(wordLines).toBe(1);
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveCSS("text-align", "justify");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

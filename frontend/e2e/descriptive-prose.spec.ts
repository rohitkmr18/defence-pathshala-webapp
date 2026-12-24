import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1440]) {
  test(`descriptions justify without restyling headings or controls at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const hero = page.getByRole("region", { name: "Exam preparation" });
    const description = hero.getByText(/Prepare like an officer, analyse like a commander/);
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
    await expect(hero.getByRole("heading", { level: 1 })).not.toHaveCSS("text-align", "justify");
    await expect(hero.getByRole("link", { name: "Attempt PYQs", exact: true })).not.toHaveCSS("text-align", "justify");
    await expect(page.getByRole("heading", { name: "UPSC repeats itself. We measured how much." }).or(page.getByRole("heading", { name: "Your mock doesn't end at submit." })).first()).not.toHaveCSS("text-align", "justify");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.goto("/about");
    await expect(page.getByText(/turns years of previous-year papers into practice/)).toHaveCSS("text-align", "justify");
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveCSS("text-align", "justify");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

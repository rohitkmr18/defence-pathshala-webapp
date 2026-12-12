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
    await expect(description).toHaveCSS("overflow-wrap", "anywhere");
    await expect(hero.getByRole("heading", { level: 1 })).not.toHaveCSS("text-align", "justify");
    await expect(hero.getByRole("link", { name: "Attempt PYQs", exact: true })).not.toHaveCSS("text-align", "justify");
    await expect(page.getByText("Which of the following writs can be issued against a private individual as well as the State?", { exact: true }).first()).not.toHaveCSS("text-align", "justify");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

    await page.goto("/about");
    await expect(page.getByText(/turns years of previous-year papers into practice/)).toHaveCSS("text-align", "justify");
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveCSS("text-align", "justify");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}

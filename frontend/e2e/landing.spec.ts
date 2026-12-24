import { test, expect } from '@playwright/test';

for (const width of [320, 390, 820, 1440]) {
  test(`landing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hero = page.getByRole('region', { name: 'Exam preparation' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^([\d,]+ real|Real) UPSC questions\. Free\. Start with this one\.$/);
    await expect(hero.getByText(/^For CDS, CAPF AC/)).toBeVisible();
    // The question is the only thing to tap: no button or link competes with it.
    const choices = hero.getByRole('group', { name: 'An X-ray can be deflected:' }).getByRole('button');
    await expect(choices).toHaveCount(4);
    await expect(hero.getByRole('link')).toHaveCount(0);
    await expect(page.getByRole('img', { name: /Rohit Kumar/ })).toHaveCount(0);
    const closing = page.locator('#final-cta');
    await expect(closing.getByRole('heading', { level: 2 })).toHaveText(/Start with one\.$/);

    // By keyboard, a wrong pick is marked, the right one explained, and the exams appear.
    await choices.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(hero.getByRole('status')).toHaveText('Not this one. The answer is D.');
    await expect(hero.getByText(/X-rays carry no charge/)).toBeVisible();
    const exams = hero.getByRole('group', { name: 'Which exam is yours? Keep going, free.' });
    await expect(exams.getByRole('link', { name: 'CDS', exact: true })).toHaveAttribute('href', '/dashboard/practice?origin=home&paper=gs&exam=CDS');
    await expect(exams.getByRole('link', { name: 'CAPF AC', exact: true })).toHaveAttribute('href', '/dashboard/practice?origin=home&paper=gs&exam=CAPF-AC');
    await expect(exams.getByRole('link', { name: 'AFCAT', exact: true })).toHaveAttribute('href', '/afcat/sample-questions');
    await expect(hero.getByRole('link', { name: 'Or take your first full mock free' })).toHaveAttribute('href', '/mock-tests');
    // The close counts the question already answered, when the count is known.
    if (/^\d/.test(await page.getByRole('heading', { level: 1 }).innerText())) await expect(closing.getByRole('heading', { level: 2 })).toHaveText(/^One answered\./);

    // The sample report ranks by marks lost, so the row to revise first is always the costliest one.
    const mocks = page.getByRole('region', { name: 'Your first full mock is free.' });
    for (const exam of await mocks.getByRole('tab').allInnerTexts()) {
      await mocks.getByRole('tab', { name: exam, exact: true }).click();
      await expect(mocks.getByRole('link', { name: `Take a free ${exam} mock`, exact: true })).toBeVisible();
      const lost = (await mocks.getByRole('cell').allInnerTexts()).map((t) => Number(t.replace('−', '')));
      expect(lost.length).toBeGreaterThan(3);
      expect(lost).toEqual([...lost].sort((a, b) => b - a));
      await expect(mocks.getByRole('row').first()).toContainText('Revise this first');
    }

    const ca = page.getByRole('region', { name: 'Current affairs, picked for your exam.' });
    // The editorial brief, quiz, capsule and library are four distinct links.
    await expect(ca.getByRole('link')).toHaveCount(4);
    await expect(ca.getByRole('link', { name: 'Browse library', exact: true })).toHaveAttribute('href', '/library');
    await expect(ca.getByRole('link', { name: 'Read the latest brief', exact: true })).toHaveAttribute('href', '/current-affairs/2030-01-01');
    await expect(ca.locator('[data-ebook-cover-stack] img')).toHaveCount(4);
    await expect(ca.getByRole('link', { name: /Daily CA Quiz/ })).toHaveAttribute('href', /current-affairs\/2030-01-01#quiz/);
    await expect(ca.getByRole('link', { name: /Monthly CA Capsule/ })).toHaveAttribute('href', /current-affairs\/monthly\//);
    await expect(page.getByRole('region', { name: 'Defence exam preparation FAQs' }).getByRole('group')).toHaveCount(10);

    // The page stays short: the old one ran to 21,800px on a phone and 15,000px on a desktop.
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(width < 640 ? 11500 : 10000);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
    await page.screenshot({ path: `../test-results/landing-refined-${width}.png`, fullPage: true });

    // An exam button opens that exam's free questions.
    await exams.getByRole('link', { name: 'CDS', exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/practice\?/);
    const events = await page.evaluate(() => (window as unknown as { dataLayer?: IArguments[] }).dataLayer?.map((item) => item[1]));
    for (const name of ['landing_view', 'landing_live_question', 'landing_exam_selection']) expect(events).toContain(name);
  });
}

test('the right answer is confirmed', async ({ page }) => {
  await page.goto('/');
  const hero = page.getByRole('region', { name: 'Exam preparation' });
  await hero.getByRole('button', { name: /neither by electric field/ }).click();
  await expect(hero.getByRole('status')).toHaveText('Correct.');
});

test('daily quiz entry targets the rendered edition quiz', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('region', { name: 'Current affairs, picked for your exam.' }).getByRole('link', { name: /Daily CA Quiz/ }).click();
  await expect(page).toHaveURL(/current-affairs\/2030-01-01#quiz/);
  await expect(page.locator('#quiz')).toBeVisible();
});

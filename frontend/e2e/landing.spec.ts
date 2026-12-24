import { test, expect } from '@playwright/test';

for (const width of [320, 390, 820, 1440]) {
  test(`landing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hero = page.getByRole('region', { name: 'Exam preparation' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('UPSC asked this in CDS 2025. Would you get it right?');
    await expect(hero.getByText(/mocks and courses for CDS, CAPF AC/)).toBeVisible();
    // The question is the only thing to tap: no button or link competes with it.
    const choices = hero.getByRole('group', { name: 'An X-ray can be deflected:' }).getByRole('button');
    await expect(choices).toHaveCount(4);
    await expect(hero.getByRole('link')).toHaveCount(0);
    await expect(page.getByRole('img', { name: /Rohit Kumar/ })).toHaveCount(0);
    const closing = page.locator('#final-cta');
    await expect(closing.getByRole('heading', { level: 2 })).toHaveText('Got 10 minutes? Do 10 questions.');

    // By keyboard, a wrong pick is marked, the right one explained, and the exams appear.
    await choices.nth(1).focus();
    await page.keyboard.press('Enter');
    await expect(hero.getByRole('status')).toHaveText('Not this one. The answer is D.');
    await expect(hero.getByText(/X-rays carry no charge/)).toBeVisible();
    const exams = hero.getByRole('group', { name: /real questions, free\. Which exam is yours\?$/ });
    await expect(exams.getByRole('link', { name: 'CDS', exact: true })).toHaveAttribute('href', '/dashboard/practice?origin=home&paper=gs&exam=CDS');
    await expect(exams.getByRole('link', { name: 'CAPF AC', exact: true })).toHaveAttribute('href', '/dashboard/practice?origin=home&paper=gs&exam=CAPF-AC');
    await expect(exams.getByRole('link', { name: 'AFCAT', exact: true })).toHaveAttribute('href', '/afcat/sample-questions');
    await expect(hero.getByRole('link', { name: 'Or take your first full mock free' })).toHaveAttribute('href', '/mock-tests');
    // The close knows one question is already done.
    await expect(closing.getByRole('heading', { level: 2 })).toHaveText(/^One down\./);

    // The free mock joins the menu bar only once the opening question has scrolled away.
    const bar = page.getByRole('navigation', { name: 'Primary' });
    await expect(bar.getByRole('link', { name: 'Free mock' })).toHaveCount(0);
    await page.locator('#mocks').scrollIntoViewIfNeeded();
    await expect(bar.getByRole('link', { name: 'Free mock' })).toHaveAttribute('href', '/mock-tests');

    // Every tool is listed by the problem it solves, and one is open at a time.
    const tools = page.getByRole('region', { name: 'What’s costing you marks?' });
    for (const [problem, href] of [['I can’t tell if I’m improving', '/dashboard'], ['I run out of time', '/mock-tests'], ['I’ve read it, but', '/dashboard/practice'], ['There’s too much news', '/current-affairs'], ['I need short notes', '/library'], ['I don’t know what to write in Paper II', '/dashboard/capf-paper-2'], ['I keep repeating', '/dashboard/mistakes']]) {
      await tools.getByRole('button', { name: problem }).click();
      await expect(tools.getByRole('link')).toHaveCount(1);
      await expect(tools.getByRole('link')).toHaveAttribute('href', href);
    }

    // What is free and what is paid is stated before anyone signs up.
    const prices = page.getByRole('region', { name: 'Most of it is free.' });
    await expect(prices.getByText('₹0', { exact: true })).toBeVisible();
    await expect(prices.getByRole('link', { name: 'Create a free account' })).toHaveAttribute('href', /^\/auth\/signup/);

    // The sample report ranks by marks lost, so the row to revise first is always the costliest one.
    const mocks = page.getByRole('region', { name: 'Know your score before exam day.' });
    for (const exam of await mocks.getByRole('tab').allInnerTexts()) {
      await mocks.getByRole('tab', { name: exam, exact: true }).click();
      await expect(mocks.getByRole('link', { name: `Take a free ${exam} mock`, exact: true })).toBeVisible();
      const lost = (await mocks.getByRole('cell').allInnerTexts()).map((t) => Number(t.replace('−', '')));
      expect(lost.length).toBeGreaterThan(3);
      expect(lost).toEqual([...lost].sort((a, b) => b - a));
      await expect(mocks.getByRole('row').first()).toContainText('Revise this first');
    }

    const ca = page.getByRole('region', { name: 'Today’s news, turned into exam questions.' });
    // The editorial brief, quiz, capsule and library are four distinct links.
    await expect(ca.getByRole('link')).toHaveCount(4);
    await expect(ca.getByRole('link', { name: 'Browse the free eBook library', exact: true })).toHaveAttribute('href', '/library');
    await expect(ca.getByRole('link', { name: 'Read the latest brief', exact: true })).toHaveAttribute('href', '/current-affairs/2030-01-01');
    await expect(ca.locator('[data-ebook-cover-stack] img')).toHaveCount(3);
    await expect(ca.getByRole('link', { name: /Daily CA Quiz/ })).toHaveAttribute('href', /current-affairs\/2030-01-01#quiz/);
    await expect(ca.getByRole('link', { name: /Monthly CA Capsule/ })).toHaveAttribute('href', /current-affairs\/monthly\//);
    // Four answers and the line that opens the rest.
    await expect(page.getByRole('region', { name: 'Defence exam preparation FAQs' }).getByRole('group')).toHaveCount(5);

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
  await page.getByRole('region', { name: 'Today’s news, turned into exam questions.' }).getByRole('link', { name: /Daily CA Quiz/ }).click();
  await expect(page).toHaveURL(/current-affairs\/2030-01-01#quiz/);
  await expect(page.locator('#quiz')).toBeVisible();
});

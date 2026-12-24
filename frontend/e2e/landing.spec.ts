import { test, expect } from '@playwright/test';
for (const width of [320, 390, 820, 1440]) {
  test(`landing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Every PYQ decoded. Every mock debriefed.');
    // Nothing is picked for the visitor: the page opens for all four exams.
    const opening = page.getByRole('region', { name: 'Exam preparation' });
    await expect(opening.getByRole('button', { pressed: true })).toHaveCount(0);
    await expect(opening.getByRole('link', { name: 'Take a free mock', exact: true })).toHaveAttribute('href', '/mock-tests');
    await expect(opening.getByRole('link', { name: 'Attempt PYQs', exact: true })).toHaveAttribute('href', '/dashboard/practice?origin=home');
    const capf = page.getByRole('button', { name: 'CAPF AC', exact: true });
    await capf.focus(); await page.keyboard.press('Enter');
    await expect(capf).toHaveAttribute('aria-pressed', 'true');
    const heroRegion = page.getByRole('region', { name: 'Exam preparation' });
    await expect(heroRegion.getByRole('link', { name: 'Attempt PYQs', exact: true })).toHaveAttribute('href', /\/dashboard\/practice\?.*exam=CAPF-AC/);
    await expect(heroRegion.getByRole('link', { name: 'Take a free CAPF AC mock' })).toHaveAttribute('href', '/mock-tests');
    await page.reload(); await expect(capf).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'AFCAT', exact: true }).click();
    await expect(page.getByRole('region', { name: 'Exam preparation' }).getByRole('link', { name: 'AFCAT Exam Guide' })).toHaveAttribute('href', '/exams/afcat');
    await expect(page.getByRole('region', { name: 'Exam preparation' }).getByRole('link', { name: 'Take a free AFCAT mock' })).toHaveAttribute('href', '/mock-tests');
    await page.goBack(); await expect(capf).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'CDS', exact: true }).click();
    const hero = page.getByRole('region', { name: 'Exam preparation' });
    // Two buttons only. The courses line joins them once courses are on sale, which this fixture is not.
    await expect(hero.getByRole('link')).toHaveCount(2);
    // The founder's record is on the page, a portrait is not.
    await expect(hero.getByText('Built by a serving officer.')).toBeVisible();
    await expect(page.getByRole('img', { name: /Rohit Kumar/ })).toHaveCount(0);
    const closing = page.getByRole('region', { name: 'Your next mock deserves a debrief.' });
    // The live question marks a wrong pick and explains the right one.
    const question = page.getByRole('region', { name: 'National Disaster Management Authority is headed by' });
    await question.getByRole('button', { name: 'the Home Minister' }).click();
    await expect(question.getByRole('status')).toContainText('The answer is A.');
    // Its own tabs change the question without changing the exam picked at the top.
    await page.getByRole('tablist', { name: 'Question from' }).getByRole('tab', { name: 'NDA' }).click();
    await expect(page.getByRole('region', { name: /copper wire/ })).toBeVisible();
    await expect(hero.getByRole('button', { name: 'CDS', exact: true })).toHaveAttribute('aria-pressed', 'true');
    // The final CTA follows the exam chosen in the hero.
    await expect(closing.getByRole('link', { name: 'Attempt PYQs' })).toHaveAttribute('href', /practice\?.*exam=CDS/);
    const ca = page.getByRole('region', { name: 'Current affairs that actually matter.' });
    // The editorial brief, quiz, capsule and library are four distinct links.
    await expect(ca.getByRole('link')).toHaveCount(4);
    await expect(ca.getByRole('link', { name: 'Browse library', exact: true })).toHaveAttribute('href', '/library');
    await expect(ca.getByRole('link', { name: 'Read the latest brief', exact: true })).toHaveAttribute('href', '/current-affairs/2030-01-01');
    await expect(ca.locator('[data-ebook-cover-stack] img')).toHaveCount(4);
    await expect(page.getByRole('region', { name: 'Defence exam preparation FAQs' }).getByRole('group')).toHaveCount(10);
    // The page stays short: the old one ran to 21,800px on a phone and 15,000px on a desktop.
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(width < 640 ? 14500 : 13000);
    await expect(ca.getByRole('link', { name: /Daily CA Quiz/ })).toHaveAttribute('href', /current-affairs\/2030-01-01#quiz/);
    await expect(ca.getByRole('link', { name: /Monthly CA Capsule/ })).toHaveAttribute('href', /current-affairs\/monthly\//);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(await page.locator('script[src*="googletagmanager"]').count()).toBe(0);
    const events = await page.evaluate(() => (window as unknown as { dataLayer?: IArguments[] }).dataLayer?.map(item => item[1]));
    expect(events).toContain('landing_view');
    expect(events).toContain('landing_exam_selection');
    await page.screenshot({ path: `../test-results/landing-refined-${width}.png`, fullPage: true });
    await expect(hero.getByRole('link', { name: 'Attempt PYQs', exact: true })).toHaveAttribute('href', /practice\?origin=home&paper=gs&exam=CDS/);
    if (width < 1024) {
      await page.evaluate(() => {
        const hero = document.querySelector('[aria-label="Exam preparation"]');
        if (hero) window.scrollTo(0, window.scrollY + hero.getBoundingClientRect().bottom + 40);
      });
      // Last in the page, after the hero's and the closing button: the bar that appears once the hero has gone.
      const bar = page.getByRole('link', { name: 'Take a free CDS mock', exact: true, includeHidden: true }).last();
      await expect(bar).toHaveAttribute('tabindex', '0');
      await expect(bar).toHaveAttribute('href', '/mock-tests');
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    const ndaButton = page.getByRole('button', { name: 'NDA', exact: true });
    if (await ndaButton.count()) {
      await ndaButton.click();
      const ndaMock = hero.getByRole('link', { name: 'Take a free NDA mock', exact: true });
      await expect(ndaMock).toHaveAttribute('href', '/mock-tests?exam=NDA#available-mocks');
      await ndaMock.focus();
      await page.keyboard.press('Enter');
      await expect(page).toHaveURL(/\/mock-tests\?exam=NDA#available-mocks$/);
      await expect(page.locator('#available-mocks')).toBeAttached();
    }
  });
}

test('daily quiz entry targets the rendered edition quiz', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('region', { name: 'Current affairs that actually matter.' }).getByRole('link', { name: /Daily CA Quiz/ }).click();
  await expect(page).toHaveURL(/current-affairs\/2030-01-01#quiz/);
  await expect(page.locator('#quiz')).toBeVisible();
});

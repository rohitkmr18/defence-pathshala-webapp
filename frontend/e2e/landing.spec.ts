import { test, expect } from '@playwright/test';

for (const width of [320, 390, 820, 1440]) {
  test(`landing at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hero = page.getByRole('region', { name: 'Exam preparation' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Your exam repeats itself. Be ready when it does.');
    await expect(hero.getByText('CDS · CAPF AC · NDA · AFCAT')).toBeVisible();
    // The builder is named on the first screen, with a small photo that has no image element to save.
    await expect(hero.getByRole('link', { name: /Built by Rohit/ })).toHaveAttribute('href', '/about');
    const photo = hero.getByRole('img', { name: /Rohit Kumar/ });
    await expect(photo).toHaveCount(1);
    expect(await photo.evaluate((node) => node.tagName + node.querySelectorAll('img').length)).toBe('DIV0');
    expect(await photo.evaluate((node) => node.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true })))).toBe(false);
    // Beside the question: past papers, the free mock and one free lesson, for anyone who would rather not answer.
    const choices = hero.getByRole('group', { name: 'An X-ray can be deflected:' }).getByRole('button');
    await expect(choices).toHaveCount(4);
    // Courses show only where they are on sale, or on a preview (run with VERCEL_ENV=preview to cover them).
    const courses = page.locator('#courses');
    const onSale = (await courses.count()) > 0;
    const lesson = hero.getByRole('link', { name: 'Free Physics lesson' });
    if (onSale) await expect(lesson).toHaveAttribute('href', /\/learn\/courses\/physics#free-lesson$/);
    await expect(hero.getByRole('link', { name: 'Start PYQs free' })).toHaveAttribute('href', '/dashboard/practice');
    await expect(hero.getByRole('link', { name: 'Take a free mock' })).toHaveAttribute('href', '/mock-tests');
    await expect(hero.getByRole('link', { name: /First mock free/ }).filter({ visible: true })).toHaveAttribute('href', '/mock-tests?exam=CDS&paper=cds-gk');
    // On a phone both main buttons and the builder are above the browser's own bar.
    if (width === 390) for (const name of ['Start PYQs free', 'Take a free mock', /Built by Rohit/]) {
      const box = (await hero.getByRole('link', { name }).boundingBox())!;
      expect(box.y + box.height).toBeLessThan(664);
    }
    // The next step waits until the first screen has gone.
    const dock = page.locator('[data-dock]');
    await expect(dock.getByRole('link')).toHaveCount(0);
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

    // The menu bar keeps the free mock where there is room, and its menu holds every tool and exam.
    const bar = page.getByRole('navigation', { name: 'Primary' });
    await expect(bar.getByRole('link', { name: 'Free mock' })).toBeVisible({ visible: width >= 640 });
    await bar.getByRole('button', { name: 'Open menu' }).click();
    const menu = page.getByRole('navigation', { name: 'Site menu' });
    for (const [name, href] of [['CDS PYQs', '/pyqs/cds'], ['NDA Exam', '/exams/nda'], ['About', '/about']]) await expect(menu.getByRole('link', { name })).toHaveAttribute('href', href);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(menu).toHaveCount(0);
    await expect(bar.getByRole('button', { name: 'Open menu' })).toBeFocused();

    // Below the first screen one button stays, and it changes to suit the section. Nothing shows through it.
    let read = 0;
    for (const [id, name, href] of [...(onSale ? [['courses', 'Watch free lesson', /physics#free-lesson$/]] : []), ['tools', 'Create free account', /^\/auth\/signup/], ['mocks', 'Take free mock', '/mock-tests'], ['daily', 'Read today’s current affairs', '/current-affairs']] as [string, string, string | RegExp][]) {
      await page.locator(`#${id}`).evaluate((node) => window.scrollTo({ top: node.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }));
      await expect(dock.getByRole('link')).toHaveText(name);
      await expect(dock.getByRole('link')).toHaveAttribute('href', href);
      const [height, now] = await page.evaluate(() => [document.querySelector('[data-dock] > div')!.getBoundingClientRect().height, document.querySelector('[data-read]')!.getBoundingClientRect().width]);
      expect(height).toBeLessThanOrEqual(64);
      expect(now).toBeGreaterThan(read);
      read = now;
    }

    // All three courses are named and priced at once, and each opens on its own question and free lesson.
    for (const title of onSale ? ['Physics', 'Chemistry', 'Biology'] : []) {
      await courses.getByRole('tab', { name: `${title} ₹199` }).click();
      await expect(courses.getByRole('link', { name: 'Start lesson 1 free' })).toHaveCount(1);
      await expect(courses.getByRole('link', { name: `See the ${title} course` })).toHaveAttribute('href', new RegExp(`/learn/courses/${title.toLowerCase()}$`));
    }
    if (onSale) {
      await courses.getByRole('button', { name: 'True', exact: true }).click();
      await expect(courses.getByText('It’s False, not True.')).toBeVisible();
    }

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
    const mocks = page.getByRole('region', { name: 'Take a full mock test. Know your score before exam day.' });
    for (const exam of await mocks.getByRole('tab').allInnerTexts()) {
      await mocks.getByRole('tab', { name: exam, exact: true }).click();
      await expect(mocks.getByRole('link', { name: `Take a free ${exam} mock`, exact: true })).toBeVisible();
      const lost = (await mocks.getByRole('cell').allInnerTexts()).map((t) => Number(t.replace('−', '')));
      // A phone shows the two costliest subjects, a wider screen shows them all.
      expect(lost.length).toBeGreaterThan(width < 640 ? 1 : 3);
      expect(lost).toEqual([...lost].sort((a, b) => b - a));
      await expect(mocks.getByRole('row').first()).toContainText('Revise this first');
    }

    // The plain facts and every exam's own pages, for readers, search engines and AI answers alike.
    const facts = page.getByRole('region', { name: /^CDS, NDA, CAPF and AFCAT preparation/ });
    await expect(facts.getByRole('listitem')).toHaveCount(4);
    for (const href of ['/exams/cds', '/pyqs/nda', '/mock/capf-p1', '/afcat', '/about', '/library']) await expect(facts.locator(`a[href="${href}"]`)).toHaveCount(1);

    const ca = page.getByRole('region', { name: 'Today’s news, turned into exam questions.' });
    // The editorial brief, quiz, capsule and library are four distinct links.
    await expect(ca.getByRole('link')).toHaveCount(4);
    await expect(ca.getByRole('link', { name: 'Browse the free eBook library', exact: true })).toHaveAttribute('href', '/library');
    await expect(ca.getByRole('link', { name: 'Read the latest brief', exact: true })).toHaveAttribute('href', '/current-affairs/2030-01-01');
    await expect(ca.locator('[data-ebook-cover-stack] img')).toHaveCount(3);
    await expect(ca.getByRole('link', { name: /Daily CA Quiz/ })).toHaveAttribute('href', /current-affairs\/2030-01-01#quiz/);
    await expect(ca.getByRole('link', { name: /Monthly CA Capsule/ })).toHaveAttribute('href', /current-affairs\/monthly\//);
    // Three answers and the line that opens the rest.
    await expect(page.getByRole('region', { name: 'Defence exam preparation FAQs' }).getByRole('group')).toHaveCount(4);

    // The page stays short: the old one ran to 21,800px on a phone and 15,000px on a desktop.
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(onSale ? 11500 : 10500);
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

test('the first HTML carries every figure, link and answer, before any script', async ({ request }) => {
  const html = await (await request.get('/')).text();
  const [title] = html.match(/<title>(.*?)<\/title>/)!.slice(1);
  expect(title).toBe('Defence Pathshala: CDS, NDA, CAPF, AFCAT Mock Tests &amp; PYQs');
  expect(html.match(/<h1/g)).toHaveLength(1);
  expect(html).toContain('previous year question papers');
  const faq = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  // Structured data only repeats what the page shows.
  const text = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&');
  for (const q of faq.find((s) => s['@type'] === 'FAQPage').mainEntity) { expect(text).toContain(q.name); expect(text).toContain(q.acceptedAnswer.text); }
  const org = faq.find((s) => s['@type'] === 'EducationalOrganization');
  expect(org.founder.map((p: { name: string }) => p.name)).toEqual(['Rohit Kumar', 'Muskan Kaim']);
  for (const url of org.sameAs) expect(text).toContain(url);
});

for (const width of [320, 390, 820, 1440]) {
  test(`about at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('One built the method. One built the mission. Both built it for you.');
    // Both founders, small, and all three channels are on the first screen.
    for (const name of ['Rohit Kumar', 'Muskan Kaim']) {
      const photo = page.getByRole('img', { name: `${name}, Co-founder, Defence Pathshala` });
      const box = (await photo.boundingBox())!;
      expect(box.width).toBeLessThan(100);
      expect(box.y + box.height).toBeLessThan(844);
      expect(await photo.evaluate((node) => node.querySelectorAll('img').length)).toBe(0);
    }
    const follow = page.getByRole('region', { name: 'Follow and message us' });
    for (const [name, href] of [['Instagram: @defencepathshala.in', 'https://www.instagram.com/defencepathshala.in'], ['YouTube: @defencepathshala18', 'https://www.youtube.com/@defencepathshala18'], ['WhatsApp Channel', 'https://whatsapp.com/channel/']]) {
      const link = follow.getByRole('link', { name: new RegExp(`^${name}`) });
      await expect(link).toHaveAttribute('href', new RegExp(`^${href}`));
      if (width >= 390) expect((await link.boundingBox())!.y).toBeLessThan(844);
    }
    await expect(page.getByRole('link', { name: 'Start PYQs free' }).first()).toHaveAttribute('href', '/dashboard/practice');
    await expect(page.getByRole('link', { name: 'Take a free mock' }).first()).toHaveAttribute('href', '/mock-tests');
    // The header works from here: its section links lead back to the homepage.
    if (width >= 1024) await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Pricing' })).toHaveAttribute('href', '/#pricing');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

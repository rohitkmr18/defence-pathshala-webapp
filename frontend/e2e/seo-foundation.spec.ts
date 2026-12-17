import { test, expect } from "@playwright/test";
for (const width of [320, 390, 1440]) {
  for (const exam of ["cds", "capf"]) {
    test(`${exam} archive at ${width}px: SSR, navigation, canonical and practice entry`, async ({ page, request }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.route(/google-analytics|googletagmanager|posthog/, route => route.abort());
      const response = await request.get(`/pyqs/${exam}`);
      expect(response.status()).toBe(200);
      const html = await response.text();
      expect(html).toContain("Previous Year Questions");
      expect(html).toContain("12");
      await page.goto(`/pyqs/${exam}`);
      await expect(page.locator("h1")).toContainText(exam === "cds" ? "CDS PYQs" : "CAPF AC PYQs");
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.defencepathshala.in/pyqs/${exam}`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const hamburger = page.getByRole("button", { name: "Open menu" });
      await expect(hamburger).toBeVisible();
      await hamburger.click();
      await expect(page.getByRole("navigation", { name: "Site menu" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Site menu" }).getByRole("link", { name: "CDS PYQs" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Site menu" }).getByRole("link", { name: "CAPF PYQs" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("navigation", { name: "Site menu" })).toHaveCount(0);
      const schemas = await page.locator('script[type="application/ld+json"]').allTextContents();
      const breadcrumb = schemas.map(s => JSON.parse(s)).find(s => s["@type"] === "BreadcrumbList");
      expect(breadcrumb.itemListElement[1].item).toBe(`https://www.defencepathshala.in/pyqs/${exam}`);
      await expect(page.getByRole("heading", {
        name: exam === "cds"
          ? "How to practise CDS PYQ questions topic-wise"
          : "How to practise CAPF AC Paper I PYQs",
      })).toBeVisible();
      if (exam === "cds") {
        await expect(page.getByRole("heading", { name: "Choose your CDS paper" })).toBeVisible();
        await expect(page.getByRole("link", { name: "Practice English" })).toHaveAttribute("href", /paper=english/);
        await expect(page.getByRole("link", { name: "Practice English" })).toHaveAttribute("href", /origin=seo_cds_english/);
        await expect(page.getByText("No eligible questions yet")).toBeVisible();
        await expect(page.getByRole("link", { name: "Choose CDS paper" })).toHaveAttribute("href", "#choose-cds-paper");
      }
      const cta = exam === "cds"
        ? page.getByRole("link", { name: "Start General Knowledge (GK) practice" })
        : page.getByRole("link", { name: "Start CAPF AC PYQ practice", exact: true });
      await expect(cta).toHaveAttribute("href", new RegExp(`origin=seo_${exam}_archive`));
      await page.screenshot({ path: testInfo.outputPath(`${exam}-${width}.png`), fullPage: true });
      await cta.click();
      await expect(page).toHaveURL(url => url.pathname === "/dashboard/practice"
        && url.searchParams.get("exam") === (exam === "cds" ? "CDS" : "CAPF-AC")
        && url.searchParams.get("origin") === `seo_${exam}_archive`);
      await expect(page.getByRole("heading", { name: "Build your drill" })).toBeVisible();
    });
  }
}
test("NDA archive and guide: SSR, canonical, FAQ schema and paper-scoped practice", async ({ page, request }) => {
  await page.route(/google-analytics|googletagmanager|posthog/, route => route.abort());
  for (const path of ["/pyqs/nda", "/exams/nda", "/pyqs/nda/trigonometry", "/pyqs/nda/2026"]) {
    expect((await request.get(path)).status(), path).toBe(200);
  }
  await page.goto("/pyqs/nda");
  await expect(page.locator("h1")).toContainText("NDA PYQs");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.defencepathshala.in/pyqs/nda");
  await expect(page.getByRole("heading", { name: "Choose your NDA paper" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Practise NDA Mathematics" })).toHaveAttribute("href", /paper=nda-maths/);
  await expect(page.getByRole("link", { name: "Practise NDA General Ability Test" })).toHaveAttribute("href", /paper=nda-gat/);
  const graphs = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(s => JSON.parse(s));
  expect(graphs.some(g => (g["@graph"] ?? []).some((n: { "@type": string }) => n["@type"] === "FAQPage"))).toBe(true);
  await page.goto("/pyqs/nda/vocabulary");
  await expect(page.locator('a[href*="/dashboard/practice"][href*="subject=Vocabulary"]').first()).toHaveAttribute("href", /paper=nda-gat/);
  await page.goto("/exams/nda");
  await expect(page.locator("h1")).toContainText("NDA Exam Guide");
  await expect(page).toHaveTitle(/NDA Exam Pattern 2027: Maths, GAT & Eligibility/);
  const currentNda = page.getByRole("region", { name: "NDA I 2027: Dates and age limit" });
  await expect(currentNda.locator('time[datetime="2026-12-22T18:00:00+05:30"]')).toBeVisible();
  await expect(currentNda.getByText("1 July 2008 to 1 July 2011, inclusive")).toBeVisible();
  await expect(currentNda.getByRole("link", { name: "See Maths and GAT exam pattern" })).toHaveAttribute("href", "#pattern");
  await expect(currentNda.getByRole("link", { name: "Official UPSC notice" })).toHaveAttribute("href", /active-examinations/);
  const ndaFaq = page.locator("#faq");
  await expect(ndaFaq.getByText("What is the NDA exam pattern?", { exact: true })).toBeVisible();
  const noMaths = ndaFaq.locator("details").filter({ hasText: "Can I apply for NDA without Maths in Class 12?" });
  await noMaths.locator("summary").click();
  await expect(noMaths.locator("p")).toContainText("still takes the written Mathematics paper");
  await expect(ndaFaq.getByRole("link", { name: "Read the official UPSC notification" })).toHaveAttribute("href", /Notif-NDANA-I-27/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.defencepathshala.in/exams/nda");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const path of ["/pyqs/nda", "/exams/nda", "/pyqs/nda/trigonometry"]) expect(sitemap).toContain(`https://www.defencepathshala.in${path}</loc>`);
  const llms = await request.get("/llms.txt");
  expect(llms.status()).toBe(200);
  expect(await llms.text()).toContain("/pyqs/nda");
});
test("invalid routes, sitemap membership and admin protection", async ({ request }) => {
  for (const path of ["/pyqs/unsupported", "/pyqs/cds/9999", "/pyqs/cds/not-a-subject"]) {
    expect((await request.get(path)).status()).toBe(404);
  }
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain("https://www.defencepathshala.in/pyqs/cds</loc>");
  expect(xml).toContain("https://www.defencepathshala.in/pyqs/capf</loc>");
  expect(xml).not.toContain("/dashboard/");
  expect((await request.get("/api/admin/seo/search-console?action=performance")).status()).toBe(401);
});


test("legacy practice entry redirects to Decode PYQs without dropping filters", async ({ request }) => {
  const cases = ["/practice", "/practice?exam=NDA&paper=nda-maths&topic=Circles"];
  for (const source of cases) {
    const response = await request.get(source, { maxRedirects: 0 });
    expect(response.status(), source).toBe(301);
    const location = response.headers()["location"];
    expect(location, source).toBeTruthy();
    const target = new URL(location, "https://www.defencepathshala.in");
    expect(target.pathname, source).toBe("/dashboard/practice");
    expect(target.search, source).toBe(new URL(source, "https://www.defencepathshala.in").search);
  }
});

test("singular PYQ aliases 301 redirect to canonical plural routes", async ({ request }) => {
  const aliases = [
    ["/pyq/cds", "/pyqs/cds"],
    ["/pyq/capf", "/pyqs/capf"],
    ["/pyq/cds/2024", "/pyqs/cds/2024"],
    ["/pyq/capf/2025", "/pyqs/capf/2025"],
    ["/pyq/cds/2024/history", "/pyqs/cds/2024/history"],
    ["/pyq/cds?origin=seo", "/pyqs/cds?origin=seo"],
  ] as const;

  for (const [alias, canonical] of aliases) {
    const result = await request.get(alias, { maxRedirects: 0 });
    expect(result.status(), alias).toBe(301);
    const location = result.headers()["location"];
    expect(new URL(location, "http://127.0.0.1:4558").pathname
      + new URL(location, "http://127.0.0.1:4558").search, alias).toBe(canonical);
  }

  // /pyq/[questionId] is an existing exact-question player route, not an SEO alias.
  // A broad /pyq/:path* redirect would break login, question recovery and answer flows.
  for (const exactQuestionPath of ["/pyq/MISSING", "/pyq/CDS_II_2026_GK_011"]) {
    const response = await request.get(exactQuestionPath, { maxRedirects: 0 });
    expect(response.status(), exactQuestionPath).not.toBe(301);
    expect(response.headers()["location"] ?? "", exactQuestionPath).not.toContain("/pyqs/");
  }

  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.status()).toBe(200);
  const sitemap = await sitemapResponse.text();
  expect(sitemap).not.toMatch(/<loc>https:\/\/www\.defencepathshala\.in\/pyq\//);
  expect(sitemap).toContain("<loc>https://www.defencepathshala.in/pyqs/cds</loc>");
  expect(sitemap).toContain("<loc>https://www.defencepathshala.in/pyqs/capf</loc>");
});

test("public identity and internal crawl controls", async ({ request }) => {
  for (const path of ["/", "/afcat", "/library", "/library/economy-decoded", "/about", "/exams/cds", "/pyqs/cds/history"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html, path).toContain(`rel="canonical" href="https://www.defencepathshala.in${path === "/" ? "" : path}"`);
    if (path !== "/") expect(html, path).not.toContain('rel="canonical" href="https://www.defencepathshala.in"');
    expect(html, path).toContain('name="twitter:title"');
    expect(html.replace(/<script[\s\S]*?<\/script>/g, ""), path).toMatch(/<h1[ >]/);
  }
  for (const path of ["/afcat/lab", "/afcat/visual-preview"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).toContain('name="robots" content="noindex, nofollow"');
    expect(html, path).not.toContain('rel="canonical" href="https://www.defencepathshala.in"');
  }
  const html = await (await request.get("/library/economy-decoded")).text();
  expect(html).toContain('"@type":"Book"');
  expect(html).toContain('https://www.defencepathshala.in/#organization');
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /dashboard$");
  expect(robots).toContain("Sitemap: https://www.defencepathshala.in/sitemap.xml");
});

for (const width of [320, 390, 1440]) {
  test(`public library and AFCAT journey at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route(/google-analytics|googletagmanager|posthog/, route => route.abort());
    for (const path of ["/library", "/library/economy-decoded", "/afcat"]) {
      await page.goto(path);
      await expect(page.locator("h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.defencepathshala.in${path}`);
    }
    await page.getByRole("link", { name: "Attempt an AFCAT full mock", exact: true }).click();
    await expect(page).toHaveURL(/#available-mocks$/);
  });
}

test("Batch 2: chapter summaries are present in initial HTML for six free ebooks", async ({ request }) => {
  const books = [
    "physics-decoded",
    "chemistry-decoded",
    "economy-decoded",
    "polity-decoded",
    "biology-decoded",
    "vocab-decoded",
  ];
  for (const slug of books) {
    const path = `/library/${slug}`;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html, path).toContain('id="ebook-learning-outline"');
    expect(html, path).toContain('href="#page-');
    expect(html, path).toContain('href="#practice"');
    expect(html, path).toContain('rel="canonical" href="https://www.defencepathshala.in');
    expect(html, path).toContain('"@type":"Book"');
  }
});

test("Batch 2: current affairs guidance is server-rendered and retains canonical", async ({ request }) => {
  const response = await request.get("/current-affairs");
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain('id="ca-study-method"');
  expect(html).toContain("How to revise daily current affairs for defence exams");
  expect(html).toContain('rel="canonical" href="https://www.defencepathshala.in/current-affairs"');
});

for (const width of [320, 390, 1440]) {
  test(`Batch 2: ebook chapter links target actual reader anchors at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route(/google-analytics|googletagmanager|posthog/, route => route.abort());
    await page.goto("/library/economy-decoded");
    await expect(page.getByRole("heading", { name: "What does Economy Decoded cover?" })).toBeVisible();
    const chapter = page.locator("section[aria-labelledby='ebook-learning-outline'] a[href^='#page-']").first();
    await expect(chapter).toBeVisible();
    const href = await chapter.getAttribute("href");
    expect(href).toMatch(/^#page-\d+$/);
    await expect(page.locator(href!)).toHaveCount(1);
    await chapter.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

for (const width of [320, 390, 1440]) {
  test(`Knowledge Hub listing and article at ${width}px: SSR, SEO, accessibility and navigation`, async ({ page, request }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    await page.route(/google-analytics|googletagmanager|posthog/, route => route.abort());
    const listing = await request.get("/learn");
    expect(listing.status()).toBe(200);
    const listingHtml = await listing.text();
    expect(listingHtml).toContain("Synthetic CDS PYQ Revision Guide");
    expect(listingHtml).toContain('href="/learn/qa-cds-pyq-guide"');
    await page.goto("/learn");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Understand the concept. Practise the exam.");
    await expect(page.getByRole("link", { name: "Synthetic CDS PYQ Revision Guide" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`knowledge-list-${width}.png`), fullPage: true });

    await page.getByRole("link", { name: "Synthetic CDS PYQ Revision Guide" }).click();
    await expect(page).toHaveURL(/\/learn\/qa-cds-pyq-guide$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Synthetic CDS PYQ Revision Guide");
    await expect(page.getByRole("heading", { name: "How to diagnose a CDS PYQ mistake" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Start relevant practice" })).toHaveAttribute("href", "/pyqs/cds");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.defencepathshala.in/learn/qa-cds-pyq-guide");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(s => JSON.parse(s));
    expect(jsonLd.some(s => s["@type"] === "Article" && s.headline === "Synthetic CDS PYQ Revision Guide")).toBe(true);
    expect(jsonLd.some(s => s["@type"] === "BreadcrumbList")).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`knowledge-article-${width}.png`), fullPage: true });

    const raw = await request.get("/learn/qa-cds-pyq-guide");
    expect(raw.status()).toBe(200);
    expect(await raw.text()).toContain("How to diagnose a CDS PYQ mistake");
  });
}

test("Knowledge Hub: published-only sitemap and invalid article routes", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  const xml = await sitemap.text();
  expect(xml).toContain("<loc>https://www.defencepathshala.in/learn</loc>");
  expect(xml).toContain("<loc>https://www.defencepathshala.in/learn/qa-cds-pyq-guide</loc>");
  for (const url of ["/learn/this-does-not-exist", "/learn/%3Cscript%3E"]) {
    const response = await request.get(url);
    expect(response.status()).toBe(404);
    expect(await response.text()).toContain("noindex");
  }
});

test("GSC server diagnostics reject anonymous requests without contacting Google", async ({ request }) => {
  for (const action of ["sites", "sitemaps", "inspect", "performance"]) {
    const response = await request.get(`/admin/seo/search-console?action=${action}`);
    expect(response.status(), action).toBe(404);
    const html = await response.text();
    expect(html).not.toContain("sc-domain:defencepathshala.in");
    expect(html).not.toContain("Google diagnostic failed");
  }
});

test("Batch 3A: CAPF and CDS archives accurately describe eligible question coverage", async ({ request }) => {
  for (const [path, expected] of [
    // Isolated upstream intentionally contains only 2026 History rows for each exam.
    ["/pyqs/capf/2026", "not necessarily the complete official paper or answer key"],
    ["/pyqs/cds/2026", "not necessarily the complete official paper or answer key"],
    ["/pyqs/capf/history", "not a claim about complete exam-paper weightage"],
    ["/pyqs/cds/history", "not a claim about complete exam-paper weightage"],
    ["/pyqs/capf/2026/history", "Share of Available PYQs"],
    ["/pyqs/cds/2026/history", "Share of Available PYQs"],
  ] as const) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html, path).toContain(expected);
    expect(html, path).not.toContain("full answer keys and performance tracking");
    expect(html, path).not.toContain("Complete solutions, explanations, and pattern intelligence");
    expect(html, path).toContain('rel="canonical" href="https://www.defencepathshala.in');
  }
});

test("Batch 3B: source-limited PYQ evidence matrix is SSR and correctly denominated", async ({ request }) => {
  for (const exam of ["cds", "capf"]) {
    const path = `/pyqs/${exam}`;
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="pyq-evidence"');
    expect(html).toContain("PYQ inventory by year and subject");
    expect(html.replace(/<!-- -->/g, "")).toContain("12 currently eligible questions");
    expect(html).toContain("Zero means no eligible question");
    expect(html).toContain(`href="/pyqs/${exam}/2026"`);
    expect(html).toContain(`href="/pyqs/${exam}/history"`);
    expect(html).toContain('rel="canonical" href="https://www.defencepathshala.in');
    expect(html).not.toContain("predicted topic weightage");
  }
});

test("Batch 3C: subject answer-readiness is grounded in eligible inventory and question provenance", async ({ request }) => {
  for (const exam of ["cds", "capf"]) {
    const response = await request.get("/pyqs/" + exam + "/history");
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain('id="subject-evidence-answers"');
    expect(html).toContain("How many");
    expect(html).toContain("Are all answers independently verified?");
    expect(html).toContain("not a claim about the total questions UPSC has asked");
    expect(html).toContain("A missing source or verification record must not be interpreted as official-key confirmation.");
    expect(html).toContain('id="subject-questions"');
    expect(html).toContain("View Recorded Answer &amp; Evidence");
    expect(html).toContain("Recorded Answer:");
    expect(html).toContain("No source reference recorded for this question.");
    expect(html).toContain("Database verification status:");
    expect(html).toContain("Not recorded");
    expect(html).not.toContain("expandable verified answers and explanations");
    expect(html).toContain('rel="canonical" href="https://www.defencepathshala.in/pyqs/' + exam + '/history"');
  }
});


test("Phase 4: exam archives expose canonical keyword-cluster links", async ({ request, page }) => {
  for (const exam of ["cds", "capf"]) {
    const response = await request.get(`/pyqs/${exam}/history`);
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(html).toContain(`href="/pyqs/${exam}"`);
    expect(html).toContain("Recorded Answer:");
    const parent = await request.get(`/pyqs/${exam}`);
    expect(parent.status()).toBe(200);
    const anchorText = exam === "cds" ? "CDS History PYQs" : "CAPF AC History PYQs";
    // React separates adjacent SSR text nodes with comment delimiters.
    const parentHtml = (await parent.text()).replace(/<!-- -->/g, "");
    expect(parentHtml).toContain(anchorText);
    expect(parentHtml).toContain(`href="/pyqs/${exam}/history"`);
    await page.goto(`/pyqs/${exam}`);
    const contextualLink = page.locator('section[aria-labelledby="archive-search-guide"]').getByRole("link", { name: anchorText, exact: true });
    // The fixture contains History only; the CAPF contextual selection intentionally prioritizes other subjects.
    const subjectCard = page.locator("#archive-subjects").getByRole("link", { name: anchorText, exact: true });
    await expect(subjectCard).toHaveAttribute("href", `/pyqs/${exam}/history`);
    if (exam === "cds") await expect(contextualLink).toHaveAttribute("href", `/pyqs/${exam}/history`);
    await page.goto(`/pyqs/${exam}/history`);
    await expect(page.getByRole("link", { name: exam === "cds" ? "Explore all CDS PYQs" : "CAPF AC PYQ archive", exact: true })).toHaveAttribute("href", `/pyqs/${exam}`);
  }
});


test("Phase 5: legacy CDS Science aliases redirect directly to canonical S&T routes", async ({ request }) => {
  for (const [source, destination] of [["/pyqs/cds/science", "/pyqs/cds/science-technology"], ["/pyq/cds/science", "/pyqs/cds/science-technology"], ["/pyqs/cds/2026/science", "/pyqs/cds/2026/science-technology"], ["/pyq/cds/2026/science", "/pyqs/cds/2026/science-technology"]]) {
    const response = await request.get(source, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(new URL(response.headers()["location"], "https://www.defencepathshala.in").pathname).toBe(destination);
  }
});

test("Phase 5: year-specific subject pages link to the comprehensive archive", async ({ page }) => {
  for (const exam of ["cds", "capf"]) {
    await page.goto(`/pyqs/${exam}/2026/history`);
    await expect(page.getByRole("link", { name: `Explore ${exam === "cds" ? "CDS" : "CAPF AC"} History PYQs from all available years`, exact: true })).toHaveAttribute("href", `/pyqs/${exam}/history`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.defencepathshala.in/pyqs/${exam}/2026/history`);
  }
});

test("CDS I 2027 is the primary guide on mobile and the old eligibility is archived", async ({ page, request }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const url = "/exams/cds";
  const response = await request.get(url);
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("CDS I 2027: Dates and application");
  expect(html).toMatch(/datetime="2026-12-22T18:00:00\+05:30"/i);
  expect(html.indexOf("CDS I 2027: Dates and application")).toBeLessThan(html.indexOf("Archived eligibility: CDS II 2026"));

  await page.goto(url);
  await expect(page).toHaveTitle(/CDS Exam 2027: Eligibility, Qualification & Age Limit/);
  await expect(page.getByRole("heading", { name: "CDS I 2027 Exam Guide", level: 1 })).toBeVisible();
  const cdsFaq = page.locator("#cds-faq");
  await expect(cdsFaq.getByText("What qualification is required for CDS I 2027?", { exact: true })).toBeVisible();
  const pattern = cdsFaq.locator("details").filter({ hasText: "What is the CDS written exam pattern for IMA, INA, AFA and OTA?" });
  await pattern.locator("summary").click();
  await expect(pattern.locator("p")).toContainText("OTA has English and General Knowledge only");
  await expect(cdsFaq.getByRole("link", { name: "Read the official UPSC notification" })).toHaveAttribute("href", /Notif-CDSE-I-27/);
  const mockLink = page.getByRole("link", { name: "Explore CDS mock tests", exact: true });
  await expect(mockLink).toHaveAttribute("href", "/mock-tests/cds");
  await expect(page.getByRole("link", { name: "Apply on UPSC" })).toHaveAttribute("href", "https://upsconline.nic.in/");
  await page.getByRole("link", { name: "Check academy eligibility" }).click();
  await expect(page).toHaveURL(/#eligibility$/);
  const current = page.getByRole("region", { name: "CDS I 2027 eligibility table", exact: true });
  await expect(current.getByRole("row", { name: /Indian Military Academy/ })).toContainText("1 Jan 2004 – 1 Jan 2009");
  await expect(current.getByRole("row", { name: /Air Force Academy/ })).toContainText("1 Jan 2002 – 1 Jan 2008");
  await expect(current.getByRole("row", { name: /OTA.*Women/ })).toContainText("1 Jan 2003 – 1 Jan 2009");

  const archive = page.getByText("Archived eligibility: CDS II 2026", { exact: true });
  const oldTable = page.getByRole("region", { name: "Archived CDS II 2026 eligibility table", includeHidden: true });
  await expect(oldTable).toBeHidden();
  await archive.click();
  await expect(oldTable).toContainText("1 Jul 2003 – 1 Jul 2008");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the CDS archive serves one canonical result for previous-year question searches", async ({ page }) => {
  await page.goto("/pyqs/cds");
  await expect(page).toHaveTitle(/CDS Previous Year Questions \(PYQs\) by Year & Topic/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.defencepathshala.in/pyqs/cds");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("CDS PYQs");
  await expect(page.getByText(/Start with the CDS PYQ archive/)).toBeVisible();
});

test("NDA mock discovery is linked from PYQs and has its own canonical URL", async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.route(/google-analytics|googletagmanager|posthog/, route => route.abort());
  await page.goto("/pyqs/nda");
  await page.getByRole("link", { name: "Explore NDA Mathematics and GAT mock tests" }).click();
  await expect(page).toHaveURL(/\/mock-tests\/nda$/);
  await expect(page.getByRole("heading", { name: "NDA Mock Test 2027: Mathematics & GAT", level: 1, exact: true })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://www.defencepathshala.in/mock-tests/nda");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole("link", { name: "NDA exam pattern and eligibility" })).toHaveAttribute("href", "/exams/nda");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("<loc>https://www.defencepathshala.in/mock-tests/nda</loc>");
  expect(sitemap).not.toContain("<loc>https://www.defencepathshala.in/mock/nda-maths</loc>");
  expect(sitemap).not.toContain("<loc>https://www.defencepathshala.in/mock/nda-gat</loc>");
});

test("guest sign-in keeps the selected NDA mock on a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const next = "/mock/nda-maths?testId=123e4567-e89b-42d3-a456-426614174000";
  await page.goto("/auth/login?" + new URLSearchParams({ next }));
  await expect(page.getByRole("heading", { name: "Continue to your NDA Mathematics mock" })).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Email address" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Email me a sign-in code" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Back to full mocks" })).toHaveAttribute("href", "/mock-tests?exam=NDA&paper=nda-maths#available-mocks");
  expect(new URL(page.url()).searchParams.get("next")).toBe(next);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBeTruthy();
});

test("guest mock selection loads email before a delayed welcome bonus", async ({ page, request }) => {
  const app = "http://127.0.0.1:4559";
  const fixture = "http://127.0.0.1:4557/__qa/welcome";
  const writes: string[] = [];
  await page.route("**/api/**", async (route) => {
    if (route.request().method() === "POST") {
      writes.push(new URL(route.request().url()).pathname);
      return route.abort();
    }
    return route.continue();
  });
  try {
    await request.get(fixture + "?delay=0");
    await page.goto(app + "/mock-tests?exam=CDS&paper=cds-gk");
    const start = page.getByRole("link", { name: "Sign in to continue", exact: true });
    const next = "/mock/cds-gk?testId=123e4567-e89b-42d3-a456-426614174000";
    await expect(start).toHaveAttribute("href", "/auth/login?" + new URLSearchParams({ next }));
    await request.get(fixture + "?delay=1");
    await start.click();
    await expect(page).toHaveURL(/\/auth\/login\?/);
    expect(new URL(page.url()).searchParams.get("next")).toBe(next);
    const email = page.getByRole("textbox", { name: "Email address" });
    await email.fill("fixture@example.test");
    expect((await (await request.get(fixture)).json()).pendingWelcome).toBeGreaterThan(0);
    await expect(page.getByText("Claim 30 welcome coins if eligible")).toBeVisible({ timeout: 10000 });
    expect(writes.filter(path => /wallet|\/mock\/|\/afcat\//.test(path))).toEqual([]);
  } finally {
    await request.get(fixture + "?delay=0");
  }
});

test("standalone CDS mock bypasses the briefing for a signed-out learner", async ({ page }) => {
  const testId = "11111111-1111-4111-8111-111111111111";
  let starts = 0;
  await page.route("**/api/mock/tests*", (route) => route.fulfill({ json: {
    tests: [{id:testId, code:"CDS-GK-M01-V1", title:"Synthetic CDS GK mock", expected_questions:120,
      duration_seconds:7200, max_marks:100, correct_points:15, wrong_points:5, points_divisor:18, blueprint:{}}],
    coinPrices: { [testId]: 40 },
  } }));
  await page.route("**/api/mock/sessions", (route) => {
    if (route.request().method() === "POST") starts++;
    return route.fulfill({ status: 401, json: { error: "Sign in required" } });
  });
  await page.goto("/mock/cds-gk");
  await page.getByRole("button", { name: "Sign in to continue", exact: true }).first().click();
  await expect(page).toHaveURL(/\/auth\/login\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/mock/cds-gk?testId=" + testId);
  await expect(page.getByRole("textbox", { name: "Email address" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Begin test" })).toHaveCount(0);
  expect(starts).toBe(0);
});

test("standalone AFCAT mock preserves the selected paper without starting an attempt", async ({ page }) => {
  const testId = "11111111-1111-4111-8111-111111111111";
  let starts = 0;
  await page.route("**/api/afcat/tests*", (route) => route.fulfill({ json: { guest:true,
    tests: [{id:testId, code:"AFCAT-FM02-V1", title:"Synthetic AFCAT mock", expected_questions:100, duration_seconds:7200}],
  } }));
  await page.route("**/api/afcat/sessions", (route) => {
    if (route.request().method() === "POST") starts++;
    return route.abort();
  });
  await page.goto("/afcat/lab?testId=" + testId);
  await expect(page).toHaveURL(/\/auth\/login\?/);
  expect(new URL(page.url()).searchParams.get("next")).toBe("/afcat/lab?testId=" + testId);
  await expect(page.getByRole("textbox", { name: "Email address" })).toBeVisible();
  expect(starts).toBe(0);
});

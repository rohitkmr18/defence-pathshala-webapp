import Link from "@/components/common/AppLink";
import ContentHero from "@/components/content/ContentHero";
import ReadTabs from "@/components/content/ReadTabs";
import { pageMetadata } from "@/lib/seo-metadata";
import { getPublishedKnowledgeArticles } from "@/lib/knowledge-hub";

export const dynamic = "force-dynamic";

export const metadata = pageMetadata({
  title: "Defence Exam Guides, Concepts and PYQ Intelligence",
  description: "Explore reliable CDS, CAPF AC, NDA and AFCAT preparation guides, exam concepts and PYQ analysis from Defence Pathshala.",
  path: "/learn",
});
export default async function KnowledgeHubPage() {
  const articles = await getPublishedKnowledgeArticles();
  return (
    <main className="min-h-screen bg-field text-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
        <nav aria-label="Breadcrumb" className="mb-3 text-xs font-semibold text-slate-500"><Link href="/" className="hover:text-blue-700">Home</Link> / Learn</nav>
        <ContentHero
          above={<ReadTabs active="learn" />}
          eyebrow="Articles"
          title="Understand the concept. Practise the exam."
          lede="Exam strategy, concept explainers and what the PYQs show, each linked to questions you can practise."
        />
        <section aria-label="Published articles" className="mt-6 grid gap-5 sm:grid-cols-2">
          {articles.map((article) => (
            <article key={article.slug} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.05)]">
              <p className="text-xs font-semibold uppercase tracking-wider text-blue-700">{article.category}{article.exam ? ` · ${article.exam}` : ""}</p>
              <h2 className="mt-3 text-xl font-bold"><Link className="hover:text-blue-700" href={`/learn/${article.slug}`}>{article.title}</Link></h2>
              <p className="dp-description mt-3 leading-7 text-slate-700">{article.description}</p>
              <Link className="mt-4 inline-block font-semibold text-blue-700 underline underline-offset-4" href={`/learn/${article.slug}`}>Read article</Link>
            </article>
          ))}
          {!articles.length && <p className="dp-description text-slate-600">Editorial articles will appear here once reviewed and published.</p>}
        </section>
        <footer className="mt-14 border-t pt-6 text-sm"><Link className="text-blue-700 underline" href="/pyqs/cds">Explore CDS PYQs</Link> · <Link className="text-blue-700 underline" href="/pyqs/capf">Explore CAPF AC PYQs</Link></footer>
      </div>
    </main>
  );
}

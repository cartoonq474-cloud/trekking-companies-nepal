import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calculator, Clock, Scale, Search, ShieldCheck } from "lucide-react";
import { getPublishedBlogPosts } from "@/lib/data/blogData";
import { buildBlogHubGraph } from "@/lib/schema/jsonLd";
import { BLOG_CATEGORIES } from "@/lib/validation/schemas";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasParams = Object.keys(params).length > 0;
  return {
    title: "Nepal Trekking Industry Blog & Briefings",
    description:
      "Data-backed articles on Nepal trekking pricing, agency verification, local vs. international operator trade-offs, and restricted-area permit logistics.",
    alternates: { canonical: "/blog/" },
    robots: hasParams ? { index: false, follow: true } : { index: true, follow: true },
  };
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export default async function BlogHubPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = typeof params.category === "string" ? params.category : "all";
  const query = typeof params.q === "string" ? params.q : "";

  const allPosts = await getPublishedBlogPosts();
  const posts = await getPublishedBlogPosts({ category: activeCategory, query });
  const jsonLd = buildBlogHubGraph(allPosts.map((p) => ({ slug: p.slug, title: p.title })));

  return (
    <div className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Dark navy hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl py-8 sm:py-12 space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Blog</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Nepal Trekking Industry Blog &amp; Briefings
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Practical briefings grounded in our public-records dataset of 106 operators and 131
              normalized trek packages — pricing gaps, agency verification checks, permit rules,
              and honest market comparisons.
            </p>
          </div>

          <form method="GET" action="/blog/" className="max-w-xl flex flex-col sm:flex-row gap-2.5 pt-1">
            {activeCategory !== "all" && (
              <input type="hidden" name="category" value={activeCategory} />
            )}
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                name="q"
                defaultValue={query}
                placeholder="Search pricing, TAAN, Manaslu..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white text-sm text-[#0C1E2E] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-300"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Search
            </button>
          </form>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-8 sm:py-10 space-y-8">
        {/* Category filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href={query ? `/blog/?q=${encodeURIComponent(query)}` : "/blog/"}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              activeCategory === "all"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-200 hover:border-[#0D6E6E]"
            }`}
          >
            All briefings ({allPosts.length})
          </Link>
          {BLOG_CATEGORIES.map((cat) => {
            const count = allPosts.filter((p) => p.category === cat).length;
            const active = activeCategory.toLowerCase() === cat.toLowerCase();
            const href = `/blog/?category=${encodeURIComponent(cat)}${
              query ? `&q=${encodeURIComponent(query)}` : ""
            }`;
            return (
              <Link
                key={cat}
                href={href}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                    : "bg-white text-slate-700 border-stone-200 hover:border-[#0D6E6E]"
                }`}
              >
                {cat}
                {count > 0 ? ` (${count})` : ""}
              </Link>
            );
          })}
        </div>

        {/* Articles grid */}
        {posts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-8 sm:p-12 text-center space-y-3">
            <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
              No matching briefings found
            </h2>
            <p className="text-sm text-slate-600">
              Try clearing your filter or search term to browse all published articles.
            </p>
            <Link
              href="/blog/"
              className="inline-flex items-center px-4 py-2 rounded-xl bg-[#0C1E2E] text-white text-sm font-semibold"
            >
              Show all posts
            </Link>
          </div>
        ) : (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {posts.map((post) => (
              <article
                key={post.id}
                className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center px-3 py-1 rounded-full font-semibold bg-[#FAF8F5] text-[#0C1E2E] border border-stone-200">
                      {post.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 tabular-nums">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {post.readingMinutes} min read
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-heading font-bold text-lg sm:text-xl text-[#0C1E2E] group-hover:text-[#0D6E6E] transition-colors leading-snug">
                      <Link href={`/blog/${post.slug}/`} className="hover:underline">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed">{post.excerpt}</p>
                  </div>

                  {post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {post.tags.slice(0, 4).map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-slate-600"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500 tabular-nums">
                    {formatDate(post.publishedAt)}
                  </span>
                  <Link
                    href={`/blog/${post.slug}/`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E]"
                  >
                    Read article
                    <ArrowRight
                      className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* Bottom CTA strip */}
        <section className="bg-[#0C1E2E] text-white rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-xl">
            <h2 className="font-heading font-bold text-xl text-white">
              Apply these briefings to your own shortlist
            </h2>
            <p className="text-sm text-slate-200 leading-relaxed">
              Check real operator registrations, compare quotes side by side, or estimate missing
              trail expenses before paying a deposit.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/compare/"
              className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <Scale className="w-4 h-4" aria-hidden="true" />
              Compare operators
            </Link>
            <Link
              href="/tools/cost-calculator/"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              Cost calculator
            </Link>
            <Link
              href="/verify/"
              className="inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Credential checker
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock, ShieldCheck } from "lucide-react";
import { extractMarkdownToc, MarkdownContent } from "@/lib/blog/markdown";
import { getPublishedBlogPostBySlug, getPublishedBlogPosts } from "@/lib/data/blogData";
import { loadDataset } from "@/lib/data/repository";
import { buildBlogPostGraph } from "@/lib/schema/jsonLd";

export const dynamic = "force-dynamic";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}/` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  const allPosts = await getPublishedBlogPosts();
  const relatedPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const toc = extractMarkdownToc(post.bodyMarkdown);
  const route = post.relatedRouteSlug ? loadDataset().routeMap[post.relatedRouteSlug] : null;

  const jsonLd = buildBlogPostGraph({
    slug: post.slug,
    title: post.title,
    description: post.excerpt,
    authorName: post.authorName,
    datePublished: post.publishedAt.slice(0, 10),
    dateModified: post.updatedAt.slice(0, 10),
    category: post.category,
  });

  return (
    <div className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Dark navy article hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl py-8 sm:py-11 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/blog/" className="hover:text-white hover:underline">
              Blog
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-teal-200 font-medium">{post.category}</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-teal-200 border border-white/20">
              {post.category}
            </span>
            <h1 className="font-heading font-bold text-2xl sm:text-4xl text-white tracking-tight leading-[1.16]">
              {post.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{post.excerpt}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-slate-300 border-t border-white/15">
            <span>
              By <strong className="text-white font-semibold">{post.authorName}</strong>
            </span>
            <span className="tabular-nums">Published {formatDate(post.publishedAt)}</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {post.readingMinutes} min read
            </span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main article column */}
        <article className="lg:col-span-8 space-y-8 min-w-0">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <MarkdownContent markdown={post.bodyMarkdown} />

            {post.tags.length > 0 && (
              <div className="mt-8 pt-5 border-t border-stone-100 flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-slate-500">Topics:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog/?q=${encodeURIComponent(tag)}`}
                    className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#FAF8F5] border border-stone-200 text-[#0C1E2E] hover:border-[#0D6E6E] hover:text-[#0D6E6E]"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between gap-4">
            <Link
              href="/blog/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to all briefings
            </Link>
            <Link
              href="/editorial/corrections/"
              className="text-xs font-medium text-slate-500 hover:text-[#0D6E6E] hover:underline"
            >
              Spot an outdated figure? Submit a correction →
            </Link>
          </div>

          {relatedPosts.length > 0 && (
            <section className="space-y-4 pt-2">
              <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">More briefings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedPosts.slice(0, 2).map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/blog/${rel.slug}/`}
                    className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-5 shadow-[0_1px_2px_rgba(12,30,46,0.05)] flex flex-col justify-between gap-3 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <span className="text-[11px] font-semibold text-[#0D6E6E]">
                        {rel.category}
                      </span>
                      <h3 className="font-heading font-bold text-sm sm:text-base text-[#0C1E2E] group-hover:text-[#0D6E6E] leading-snug">
                        {rel.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E]">
                      Read article
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </article>

        {/* Right sticky sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          {toc.length > 0 && (
            <nav
              aria-label="Article sections"
              className="bg-white rounded-2xl border border-stone-200 p-5 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-3"
            >
              <h2 className="font-heading font-bold text-sm text-[#0C1E2E]">On this page</h2>
              <ul className="space-y-2 text-xs sm:text-sm">
                {toc.map((item) => (
                  <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
                    <a
                      href={`#${item.id}`}
                      className="text-slate-600 hover:text-[#0D6E6E] hover:underline leading-snug block"
                    >
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-[0_1px_2px_rgba(12,30,46,0.05)] space-y-3">
            <h2 className="font-heading font-bold text-sm text-[#0C1E2E]">Useful TCN tools</h2>
            <ul className="space-y-2 text-sm">
              {route && (
                <li>
                  <Link
                    href={`/best/${route.slug}/`}
                    className="text-[#0D6E6E] font-semibold hover:underline"
                  >
                    Best {route.shortName} companies →
                  </Link>
                </li>
              )}
              <li>
                <Link href="/companies/" className="text-slate-700 hover:text-[#0D6E6E] hover:underline">
                  Browse 106 audited operators
                </Link>
              </li>
              <li>
                <Link href="/compare/" className="text-slate-700 hover:text-[#0D6E6E] hover:underline">
                  Side-by-side comparison tool
                </Link>
              </li>
              <li>
                <Link
                  href="/tools/cost-calculator/"
                  className="text-slate-700 hover:text-[#0D6E6E] hover:underline"
                >
                  Trek cost calculator
                </Link>
              </li>
              <li>
                <Link href="/verify/" className="text-slate-700 hover:text-[#0D6E6E] hover:underline">
                  Official credential checker
                </Link>
              </li>
            </ul>
          </div>

          <div className="bg-teal-50/70 rounded-2xl border border-teal-200 p-5 space-y-2">
            <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#0C1E2E]">
              <ShieldCheck className="w-4 h-4 text-[#0D6E6E]" />
              Editorial independence
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Nobody pays to be featured or ranked in TCN briefings. Every statistic comes from our
              audited public-records dataset.{" "}
              <Link href="/editorial/independence/" className="text-[#0D6E6E] font-semibold hover:underline">
                Read charter →
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { MessageSquarePlus, PlusCircle } from "lucide-react";
import { CompanyReviewsSection } from "@/components/CompanyReviewsSection";
import {
  computeReviewSummary,
  getAllApprovedReviews,
} from "@/lib/data/liveData";
import { loadDataset } from "@/lib/data/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Traveler Reviews of Nepal Trekking Companies",
  description:
    "Read human-moderated traveler reviews of Nepal trekking companies, covering guide quality, altitude safety, pricing honesty, and porter welfare.",
  alternates: { canonical: "/reviews/" },
};

export default async function ReviewsHubPage({
  searchParams,
}: {
  searchParams: Promise<{ route?: string }>;
}) {
  const params = await searchParams;
  const activeRoute = typeof params.route === "string" ? params.route : "all";
  const dataset = loadDataset();
  const reviews = await getAllApprovedReviews({ routeSlug: activeRoute, limit: 100 });
  const summary = computeReviewSummary(reviews);

  return (
    <div className="bg-[#FAF8F5]">
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl py-8 sm:py-11 space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Traveler Reviews</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight">
              Verified Nepal trekking company reviews
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Every review is submitted directly by a trekker and checked by a quality rater before
              publishing. Zero scraped stars, zero pay-to-remove moderation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/write-review/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold min-h-[44px]"
            >
              <MessageSquarePlus className="w-4 h-4" />
              Write a review
            </Link>
            <Link
              href="/add-company/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-white text-sm font-semibold min-h-[44px]"
            >
              <PlusCircle className="w-4 h-4" />
              Add your company
            </Link>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl py-8 sm:py-10 space-y-8">
        {/* Route filter pills */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/reviews/"
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              activeRoute === "all"
                ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                : "bg-white text-slate-700 border-stone-200 hover:border-[#0D6E6E]"
            }`}
          >
            All routes
          </Link>
          {dataset.routes.map((route) => (
            <Link
              key={route.slug}
              href={`/reviews/?route=${route.slug}`}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                activeRoute === route.slug
                  ? "bg-[#0C1E2E] text-white border-[#0C1E2E]"
                  : "bg-white text-slate-700 border-stone-200 hover:border-[#0D6E6E]"
              }`}
            >
              {route.shortName}
            </Link>
          ))}
        </div>

        <CompanyReviewsSection reviews={reviews} summary={summary} showCompanyLink />
      </div>
    </div>
  );
}

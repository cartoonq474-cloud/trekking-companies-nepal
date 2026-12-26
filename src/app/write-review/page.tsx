import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { WriteReviewWizardClient } from "@/components/WriteReviewWizardClient";
import { loadDatasetWithApprovedCompanies } from "@/lib/data/liveData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Write a Trekking Company Review — Nepal",
  description:
    "Share your first-hand experience trekking in Nepal. Every review is manually checked by a TCN quality rater before going live.",
  alternates: { canonical: "/write-review/" },
};

export default async function WriteReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string }>;
}) {
  const params = await searchParams;
  const dataset = await loadDatasetWithApprovedCompanies();

  const companies = dataset.companies
    .map((c) => ({
      slug: c.slug,
      brandName: c.brandName,
      hqCity: c.hqCity,
      hqCountry: c.hqCountry,
    }))
    .sort((a, b) => a.brandName.localeCompare(b.brandName));

  const routes = dataset.routes.map((r) => ({
    slug: r.slug,
    name: r.name,
    regionName: r.regionName,
  }));

  const initialCompanySlug = typeof params.company === "string" ? params.company : undefined;

  return (
    <div className="bg-[#FAF8F5]">
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-4xl py-8 sm:py-11 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/reviews/" className="hover:text-white hover:underline">
              Reviews
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Write a review</span>
          </nav>

          <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight">
            Write a trekking company review
          </h1>
          <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
            Help future trekkers verify guide quality, altitude safety, pricing honesty, and porter
            care. Every submission stays private until approved by a human quality rater.
          </p>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-xs text-teal-100">
            <ShieldCheck className="w-4 h-4 text-teal-300 shrink-0" />
            <span>Zero unmoderated posts · Private emails &amp; booking notes never published</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-4xl py-8 sm:py-10">
        <WriteReviewWizardClient
          companies={companies}
          routes={routes}
          initialCompanySlug={initialCompanySlug}
        />
      </div>
    </div>
  );
}

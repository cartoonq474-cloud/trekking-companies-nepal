import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, Calculator, ShieldCheck } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { ComparisonMatrixClient } from "@/components/ComparisonMatrixClient";
import { toComparisonItem } from "@/lib/data/comparison";
import { CURATED_MATCHUPS } from "@/lib/data/matchups";
import { loadDataset } from "@/lib/data/repository";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasIds = Boolean(params.ids);
  return {
    title: "Compare Nepal Trekking Companies Side by Side",
    description:
      "Compare 2–3 Nepal trekking operators across estimated all-in USD costs, Ramechhap transfers, weather-delay policies, verified registrations, and staff welfare disclosures.",
    alternates: { canonical: "/compare/" },
    robots: hasIds ? { index: false, follow: true } : { index: true, follow: true },
  };
}

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<{ ids?: string }>;
}) {
  const params = await searchParams;
  const dataset = loadDataset();
  const items = dataset.companies.map(toComparisonItem);
  const companyMap = new Map(dataset.companies.map((c) => [c.slug, c]));

  const requested =
    typeof params.ids === "string"
      ? params.ids
          .split(",")
          .filter((s) => items.some((c) => c.slug === s))
          .slice(0, 3)
      : [];

  const initialSlugs =
    requested.length > 0
      ? requested
      : ["nepal-hiking-team", "g-adventures", "himalayan-glacier"];

  return (
    <div className="bg-[#FAF8F5]">
      {/* Dark navy header band */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container pt-8 pb-12 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Compare</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Compare Trekking Companies Side by Side
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Put up to three Nepal trekking operators side by side across published registrations,
              all-in Everest Base Camp cost estimates, acclimatization pacing, and staff welfare
              disclosures.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-slate-200 pt-1">
            <span className="tabular-nums">{items.length} operators available</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Up to 3 side by side</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
              Public records only
            </span>
          </div>
        </div>
      </header>

      <div className="tcn-container py-10 space-y-12">
        <Suspense
          fallback={
            <div className="bg-white border border-stone-200 rounded-2xl p-8 text-sm text-stone-600 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
              Loading comparison table...
            </div>
          }
        >
          <ComparisonMatrixClient allCompanies={items} initialSlugs={initialSlugs} />
        </Suspense>

        {/* Curated Head-to-Head Editorial Matchups */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tracking-tight">
                Curated head-to-head matchups
              </h2>
              <p className="text-sm text-stone-600">
                Written comparisons covering the operator pairs trekkers ask about most often.
              </p>
            </div>
            <Link
              href="/tools/cost-calculator/"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E] hover:underline"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              Estimate a custom quote
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CURATED_MATCHUPS.map((m) => {
              const compA = companyMap.get(m.slugA);
              const compB = companyMap.get(m.slugB);
              return (
                <Link
                  key={m.slug}
                  href={`/compare/${m.slug}/`}
                  className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    {compA && compB && (
                      <div className="flex items-center gap-2.5">
                        <CompanyLogo slug={compA.slug} name={compA.brandName} size={36} />
                        <span className="text-xs font-medium text-stone-400">vs</span>
                        <CompanyLogo slug={compB.slug} name={compB.brandName} size={36} />
                      </div>
                    )}
                    <div className="space-y-1.5">
                      <h3 className="font-heading font-bold text-base text-[#0C1E2E] group-hover:text-[#0D6E6E] transition-colors leading-snug">
                        {m.title}
                      </h3>
                      <p className="text-sm text-stone-600 leading-relaxed">{m.subtitle}</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E]">
                    Read head-to-head
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Bottom independence & logo notice */}
        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Comparisons are compiled from publicly published operator pages and official registries.
            No company pays for placement or favorable framing. Company logos remain the trademarks
            of their respective owners and are shown solely for identification.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/methodology/" className="font-medium text-[#0D6E6E] hover:underline">
              How we compare
            </Link>
            <Link
              href="/editorial/privacy-terms/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Terms &amp; logo notice
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

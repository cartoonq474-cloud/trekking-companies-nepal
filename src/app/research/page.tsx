import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BarChart3, BookOpen, Calculator, Globe2, ShieldCheck } from "lucide-react";
import { computeEbcIndexStats, loadDataset } from "@/lib/data/repository";
import { formatUsd } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Trekking Companies Nepal Research — Industry Pricing & Market Studies",
  description:
    "Original, public-record pricing studies, local vs. international operator comparisons, and industry benchmarks for Nepal's trekking sector.",
  alternates: { canonical: "/research/" },
};

export default function ResearchHubPage() {
  const dataset = loadDataset();
  const stats = computeEbcIndexStats(dataset);
  const localIntlGapUsd = Math.max(0, stats.intlAvgNormalizedUsd - stats.localAvgNormalizedUsd);

  const studies = [
    {
      slug: "everest-base-camp-price-index",
      category: "Pricing index",
      title: "Everest Base Camp True-Cost Price Index (2027)",
      desc: "Side-by-side comparison of advertised package prices versus estimated all-in USD costs, showing how Ramechhap transfers, trail meals, drinking water, showers, and tips add up.",
      statPill: `Average extras added: +${formatUsd(stats.avgGapUsd)}`,
      icon: BarChart3,
    },
    {
      slug: "local-vs-international-operators",
      category: "Market structure",
      title: "Local Nepal Operators vs. International Brands",
      desc: "Evidence-backed cost gap and trade-off breakdown covering home-country financial bonding (such as UK ATOL and ABTOT), direct ground accountability, and pricing structure.",
      statPill: `Average gap: ${formatUsd(localIntlGapUsd)}`,
      icon: Globe2,
    },
  ];

  return (
    <div className="bg-[#FAF8F5]">
      {/* Dark navy hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl pt-8 pb-20 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">Research</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              Original Nepal Trekking Industry Research
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              Every chart pairs visual stacked cost bars with a matching data table, sample size,
              collection date, and plain-English formula — built for travelers, journalists, and
              researchers.
            </p>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* Overlapping 4-column KPI ribbon */}
        <section
          aria-label="Research dataset highlights"
          className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
        >
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Operators tracked</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {dataset.companies.length}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Published EBC packages</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {stats.sampleSize}
            </div>
          </div>
          <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
            <div className="text-xs font-medium text-stone-500">Avg. added costs (EBC)</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
              +{formatUsd(stats.avgGapUsd)}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Local vs. intl avg. gap</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0D6E6E] tabular-nums">
              {formatUsd(localIntlGapUsd)}
            </div>
          </div>
        </section>

        {/* 2-column studies grid */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {studies.map((study) => {
            const Icon = study.icon;
            return (
              <Link
                key={study.slug}
                href={`/research/${study.slug}/`}
                className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-6 sm:p-7 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex flex-col justify-between gap-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FAF8F5] text-[#0C1E2E] border border-stone-200">
                      <Icon className="w-3.5 h-3.5 text-[#0D6E6E]" aria-hidden="true" />
                      {study.category}
                    </span>
                    <span className="text-xs font-medium text-stone-500 tabular-nums">
                      n={stats.sampleSize} operators
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="font-heading font-bold text-xl sm:text-2xl text-[#0C1E2E] group-hover:text-[#0D6E6E] transition-colors leading-snug">
                      {study.title}
                    </h2>
                    <p className="text-sm text-stone-600 leading-relaxed">{study.desc}</p>
                  </div>

                  <div>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-[#C85A32]/10 text-[#9A3D1D] tabular-nums">
                      {study.statPill}
                    </span>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D6E6E]">
                  Read full study
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </Link>
            );
          })}
        </section>

        {/* How our research is compiled + cross-links */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 font-heading font-bold text-lg text-[#0C1E2E]">
              <ShieldCheck className="w-5 h-5 text-[#0D6E6E]" aria-hidden="true" />
              How our research is compiled
            </div>
            <p className="text-sm text-stone-600 leading-relaxed">
              Figures are gathered solely from publicly published operator websites and official
              registries. Quote-only agencies are clearly excluded from numerical averages so we
              never invent placeholder prices. Updated 25 December 2026.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link
              href="/tools/cost-calculator/"
              className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <Calculator className="w-4 h-4" aria-hidden="true" />
              Check your quote
            </Link>
            <Link
              href="/guides/"
              className="inline-flex items-center gap-1.5 bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
            >
              <BookOpen className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
              Vetting guides
            </Link>
          </div>
        </section>

        {/* Bottom independence & logo notice */}
        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Research datasets are independent and compiled from public sources. No operator pays to
            be featured or adjusted. Company logos remain trademarks of their owners and appear for
            identification only.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/methodology/" className="font-medium text-[#0D6E6E] hover:underline">
              Methodology
            </Link>
            <Link
              href="/editorial/corrections/"
              className="font-medium text-[#0D6E6E] hover:underline"
            >
              Submit a correction
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

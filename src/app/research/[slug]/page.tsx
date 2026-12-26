import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, CheckCircle2 } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { ResearchChartBlock, type ChartDataRow } from "@/components/ResearchChartBlock";
import { formatOperatorRole } from "@/lib/data/companyProfile";
import { computeEbcIndexStats, loadDataset } from "@/lib/data/repository";
import { buildResearchDatasetGraph } from "@/lib/schema/jsonLd";
import { formatUsd } from "@/lib/utils";

const VALID_SLUGS = ["everest-base-camp-price-index", "local-vs-international-operators"] as const;

export function generateStaticParams() {
  return VALID_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "everest-base-camp-price-index") {
    return {
      title: "Everest Base Camp True-Cost Price Index (2027)",
      description:
        "Everest Base Camp package price comparison analyzing advertised prices versus estimated all-in USD costs across local Nepal and international operators.",
      alternates: { canonical: `/research/${slug}/` },
    };
  }
  if (slug === "local-vs-international-operators") {
    return {
      title: "Local Nepal Operators vs. International Brands — Cost & Trade-Off Study",
      description:
        "How direct Nepal trekking companies compare against international ATOL-bonded brands in estimated all-in costs, subcontracting, and consumer protection.",
      alternates: { canonical: `/research/${slug}/` },
    };
  }
  return { title: "Study Not Found" };
}

export default async function ResearchStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!VALID_SLUGS.includes(slug as (typeof VALID_SLUGS)[number])) notFound();

  const dataset = loadDataset();
  const stats = computeEbcIndexStats(dataset);
  const isEbcIndex = slug === "everest-base-camp-price-index";
  const title = isEbcIndex
    ? "Everest Base Camp True-Cost Price Index (2027)"
    : "Local Nepal Operators vs. International Brands";

  const jsonLd = buildResearchDatasetGraph({
    slug,
    title,
    description:
      "Public-record pricing study analyzing advertised versus estimated all-in USD Everest Base Camp package costs across real trekking operators.",
    datePublished: "2026-12-25",
    dateModified: "2026-12-25",
    variableMeasured: [
      "advertised_price_usd",
      "added_mandatory_allowance_usd",
      "estimated_all_in_usd",
    ],
  });

  const rows: ChartDataRow[] = [...stats.rows]
    .sort((a, b) => a.pkg.normalization.normalizedAllInUsd - b.pkg.normalization.normalizedAllInUsd)
    .map((r) => ({
      slug: r.company.slug,
      label: r.company.brandName,
      roleLabel: formatOperatorRole(r.company.operatorRole),
      advertisedUsd: r.pkg.advertisedPriceUsd,
      allInUsd: r.pkg.normalization.normalizedAllInUsd,
    }));

  const summaryRows: ChartDataRow[] = [
    {
      label: "Nepal-based operators (average)",
      roleLabel: `${stats.localCount} operators`,
      advertisedUsd: Math.round(
        stats.rows
          .filter((r) => r.company.operatorRole === "direct_nepal_operator")
          .reduce((a, b) => a + b.pkg.advertisedPriceUsd, 0) / Math.max(1, stats.localCount)
      ),
      allInUsd: stats.localAvgNormalizedUsd,
    },
    {
      label: "International brands (average)",
      roleLabel: `${stats.intlCount} operators`,
      advertisedUsd: Math.round(
        stats.rows
          .filter((r) => r.company.operatorRole !== "direct_nepal_operator")
          .reduce((a, b) => a + b.pkg.advertisedPriceUsd, 0) / Math.max(1, stats.intlCount)
      ),
      allInUsd: stats.intlAvgNormalizedUsd,
    },
  ];

  const otherStudy = isEbcIndex
    ? {
        href: "/research/local-vs-international-operators/",
        title: "Local Nepal Operators vs. International Brands",
        desc: "Compare average price gaps alongside financial bonding and ground-accountability trade-offs.",
      }
    : {
        href: "/research/everest-base-camp-price-index/",
        title: "Everest Base Camp True-Cost Price Index (2027)",
        desc: "See every sampled operator's advertised price versus estimated all-in cost.",
      };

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
        <div className="tcn-container max-w-5xl pt-8 pb-20 space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/research/" className="hover:text-white hover:underline">
              Research
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">
              {isEbcIndex ? "EBC Price Index" : "Local vs. International"}
            </span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {isEbcIndex
                ? "Headline Everest Base Camp prices hide major differences in what is included. This study applies our 14-point 2027 standard cost table across sampled operators to show realistic all-in trip budgets."
                : "Comparing direct Kathmandu and Pokhara agencies against overseas-headquartered brands across estimated all-in costs, consumer insolvency protection, and local ground delivery."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
            <span>Updated 25 December 2026</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span className="tabular-nums">
              Sample: {stats.sampleSize} operators with published EBC rates
            </span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Public records only</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* Overlapping 4-column KPI ribbon */}
        <section
          aria-label="Key findings"
          className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
        >
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Avg. advertised EBC</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              {formatUsd(stats.avgStickerUsd)}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Avg. estimated all-in</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
              ~{formatUsd(stats.avgNormalizedUsd)}
            </div>
          </div>
          <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
            <div className="text-xs font-medium text-stone-500">Avg. added costs</div>
            <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
              +{formatUsd(stats.avgGapUsd)}
            </div>
          </div>
          <div className="p-5 space-y-1">
            <div className="text-xs font-medium text-stone-500">Local vs. intl avg.</div>
            <div className="font-heading font-bold text-lg sm:text-xl text-[#0D6E6E] tabular-nums pt-0.5">
              ~{formatUsd(stats.localAvgNormalizedUsd)} vs. ~{formatUsd(stats.intlAvgNormalizedUsd)}
            </div>
          </div>
        </section>

        {/* Chart + matching native table */}
        <ResearchChartBlock
          title={
            isEbcIndex
              ? "Advertised EBC price vs. estimated all-in cost (USD)"
              : "Nepal-based vs. international brand average (EBC, USD)"
          }
          subtitle="2027 standard cost estimate · Public-record audit updated 25 December 2026 · Sorted low to high by all-in cost."
          rows={isEbcIndex ? rows : summaryRows}
          citationText={`Source: Trekking Companies Nepal — ${title} (2027 standard cost estimate, n=${stats.sampleSize} operators, updated 25 December 2026).`}
        />

        {/* Structural trade-offs card for Local vs. International study */}
        {!isEbcIndex && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
              <div className="space-y-1">
                <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
                  Direct Nepal operators
                </h2>
                <p className="text-xs text-stone-500">
                  Sample average: ~{formatUsd(stats.localAvgNormalizedUsd)} ({stats.localCount}{" "}
                  operators)
                </p>
              </div>
              <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
                {[
                  "Lowest total cost — typically avoids overseas marketing and reseller margins.",
                  "Direct contact with the Kathmandu or Pokhara team executing your trek on the ground.",
                  "Flexible private departures, custom acclimatization days, and tiered group pricing.",
                  "Verify OCR, TAAN, and written weather-delay clauses yourself before sending deposits.",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#0D6E6E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
              <div className="space-y-1">
                <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
                  International brands
                </h2>
                <p className="text-xs text-stone-500">
                  Sample average: ~{formatUsd(stats.intlAvgNormalizedUsd)} ({stats.intlCount}{" "}
                  operators)
                </p>
              </div>
              <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
                {[
                  "Home-country consumer protection (e.g., UK ATOL, ABTA, or ABTOT insolvency bonding).",
                  "Familiar global booking contracts, multi-currency payment, and 24/7 overseas support.",
                  "Most subcontract ground operations in Nepal to a licensed local partner agency.",
                  "Higher all-in cost — watch carefully for excluded trail meals on base-rate departures.",
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="w-4 h-4 text-[#0C1E2E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {/* Methodology & limitations */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-3 text-sm text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            Methodology &amp; limitations
          </h2>
          <p>
            Every package is adjusted using our public 2027 standard allowance table, adding
            baseline route costs whenever domestic flights ($430), Ramechhap transfers ($70),
            statutory permits ($45 non-SAARC on EBC), daily trail meals ($32/day on EBC), pre/post
            city hotels, airport transfers, trail extras ($220), or customary tips ($160) are
            excluded or left undocumented.
          </p>
          <p>
            <strong className="text-[#0C1E2E]">Data sourcing note:</strong> Figures are compiled
            strictly from publicly accessible operator websites and online institutional registries
            across {dataset.companies.length} real operators ({stats.sampleSize} with published EBC
            pricing; quote-only operators are excluded from numerical averages). Read the full{" "}
            <Link href="/methodology/" className="text-[#0D6E6E] font-semibold hover:underline">
              cost methodology
            </Link>{" "}
            or submit updated public documentation via{" "}
            <Link
              href="/editorial/corrections/"
              className="text-[#0D6E6E] font-semibold hover:underline"
            >
              Corrections &amp; Right of Reply
            </Link>
            .
          </p>
        </section>

        {/* Sampled operators pill grid */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
              Operators included in this sample ({stats.sampleSize})
            </h2>
            <Link
              href="/companies/"
              className="text-sm font-semibold text-[#0D6E6E] hover:underline"
            >
              Browse all {dataset.companies.length} operators →
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {stats.rows.map((r) => (
              <Link
                key={r.company.slug}
                href={`/companies/${r.company.slug}/`}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] shadow-[0_1px_2px_rgba(12,30,46,0.04)] transition-colors"
              >
                <CompanyLogo slug={r.company.slug} name={r.company.brandName} size={24} />
                <span>{r.company.brandName}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* Cross-link strip */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link
            href={otherStudy.href}
            className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] transition-all flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="text-xs font-medium text-stone-500">Related study</div>
              <div className="font-heading font-bold text-base text-[#0C1E2E] group-hover:text-[#0D6E6E]">
                {otherStudy.title}
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">{otherStudy.desc}</p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E]">
              Read study <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/tools/cost-calculator/"
            className="group bg-[#0C1E2E] rounded-2xl p-5 text-white flex flex-col justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-200">
                <Calculator className="w-3.5 h-3.5" aria-hidden="true" />
                Interactive tool
              </div>
              <div className="font-heading font-bold text-base text-white">
                Check your own trekking quote
              </div>
              <p className="text-sm text-slate-200 leading-relaxed">
                Enter any emailed USD price, toggle inclusions, and compare directly against these
                benchmarks.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-200 group-hover:text-white">
              Open cost calculator <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </Link>
        </section>

        {/* Bottom notice */}
        <footer className="border-t border-stone-200 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
          <p className="max-w-2xl leading-relaxed">
            Figures are sourced from publicly published operator websites and official registries.
            No company pays for placement or adjustment. Company logos remain trademarks of their
            respective owners and appear solely for identification.
          </p>
          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <Link href="/methodology/" className="font-medium text-[#0D6E6E] hover:underline">
              Methodology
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

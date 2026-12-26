import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, CheckCircle2, Download, ShieldCheck } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { ResearchChartBlock, type ChartDataRow } from "@/components/ResearchChartBlock";
import { ResearchMetricBarBlock, type MetricBarRow } from "@/components/ResearchMetricBarBlock";
import { formatOperatorRole } from "@/lib/data/companyProfile";
import { computeEbcIndexStats, loadDataset } from "@/lib/data/repository";
import {
  computeMultiRoutePriceStats,
  computeOperatorCensusStats,
  computeTransparencyStats,
  OPEN_DATASET_FILES,
  RESEARCH_STUDIES,
  RESEARCH_UPDATED_DATE,
  RESEARCH_UPDATED_LABEL,
  type ResearchSlug,
} from "@/lib/data/research";
import { buildResearchDatasetGraph } from "@/lib/schema/jsonLd";
import { formatUsd } from "@/lib/utils";

const STUDY_MAP = Object.fromEntries(RESEARCH_STUDIES.map((s) => [s.slug, s])) as Record<
  ResearchSlug,
  (typeof RESEARCH_STUDIES)[number]
>;

export function generateStaticParams() {
  return RESEARCH_STUDIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = STUDY_MAP[slug as ResearchSlug];
  if (!meta) return { title: "Study Not Found" };
  return {
    title: meta.metaTitle,
    description: meta.metaDescription,
    alternates: { canonical: `/research/${slug}/` },
  };
}

function OpenDataStrip() {
  return (
    <section
      aria-label="Download underlying open datasets"
      className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
    >
      <div className="space-y-1 max-w-xl">
        <div className="font-heading font-bold text-base text-[#0C1E2E]">
          Download open dataset (CC BY 4.0)
        </div>
        <p className="text-xs sm:text-sm text-stone-600">
          Machine-readable snapshots updated {RESEARCH_UPDATED_LABEL} for journalists, researchers,
          and analysis.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {OPEN_DATASET_FILES.map((file) => (
          <a
            key={file.contentUrl}
            href={file.contentUrl}
            download
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-full bg-[#FAF8F5] border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] transition-colors min-h-[36px]"
          >
            <Download className="w-3.5 h-3.5 text-[#0D6E6E]" aria-hidden="true" />
            {file.shortLabel}
          </a>
        ))}
      </div>
    </section>
  );
}

export default async function ResearchStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const meta = STUDY_MAP[slug as ResearchSlug];
  if (!meta) notFound();

  const dataset = loadDataset();
  const ebcStats = computeEbcIndexStats(dataset);
  const multiStats = computeMultiRoutePriceStats(dataset);
  const transparency = computeTransparencyStats(dataset);
  const census = computeOperatorCensusStats(dataset);

  const jsonLd = buildResearchDatasetGraph({
    slug: meta.slug,
    title: meta.title,
    description: meta.metaDescription,
    datePublished: RESEARCH_UPDATED_DATE,
    dateModified: RESEARCH_UPDATED_DATE,
    variableMeasured: meta.variableMeasured,
    downloads: OPEN_DATASET_FILES,
  });

  const isEbcIndex = slug === "everest-base-camp-price-index";
  const isLocalVsIntl = slug === "local-vs-international-operators";
  const isMultiRoute = slug === "annapurna-manaslu-langtang-price-index";
  const isTransparency = slug === "nepal-trekking-transparency-report";
  const isCensus = slug === "nepal-trekking-operator-census";

  const ebcRows: ChartDataRow[] = [...ebcStats.rows]
    .sort((a, b) => a.pkg.normalization.normalizedAllInUsd - b.pkg.normalization.normalizedAllInUsd)
    .map((r) => ({
      slug: r.company.slug,
      label: r.company.brandName,
      roleLabel: formatOperatorRole(r.company.operatorRole),
      advertisedUsd: r.pkg.advertisedPriceUsd,
      allInUsd: r.pkg.normalization.normalizedAllInUsd,
    }));

  const localVsIntlSummaryRows: ChartDataRow[] = [
    {
      label: "Nepal-based operators (average)",
      roleLabel: `${ebcStats.localCount} operators`,
      advertisedUsd: Math.round(
        ebcStats.rows
          .filter((r) => r.company.operatorRole === "direct_nepal_operator")
          .reduce((a, b) => a + b.pkg.advertisedPriceUsd, 0) / Math.max(1, ebcStats.localCount)
      ),
      allInUsd: ebcStats.localAvgNormalizedUsd,
    },
    {
      label: "International brands (average)",
      roleLabel: `${ebcStats.intlCount} operators`,
      advertisedUsd: Math.round(
        ebcStats.rows
          .filter((r) => r.company.operatorRole !== "direct_nepal_operator")
          .reduce((a, b) => a + b.pkg.advertisedPriceUsd, 0) / Math.max(1, ebcStats.intlCount)
      ),
      allInUsd: ebcStats.intlAvgNormalizedUsd,
    },
  ];

  const multiRouteSummaryRows: ChartDataRow[] = multiStats.buckets.map((b) => ({
    label: b.routeName,
    roleLabel: `${b.sampleSize} quotes`,
    advertisedUsd: b.avgAdvertisedUsd,
    allInUsd: b.avgAllInUsd,
  }));

  const transparencyRows: MetricBarRow[] = [
    {
      label: "TAAN or TAAN Gandaki verified (Nepal-based only)",
      description:
        "Confirmed directly on official taan.org.np/members or taangandaki.org directories.",
      primaryValue: transparency.taanVerifiedPct,
      displayValue: `${transparency.taanVerifiedPct}%`,
      countText: `${transparency.taanVerifiedCount} of ${transparency.localOperators}`,
      localText: `${transparency.taanVerifiedPct}% (${transparency.taanVerifiedCount}/${transparency.localOperators})`,
      intlText: "N/A",
      barColor: "teal",
    },
    {
      label: "TAAN membership disclosed or verified (Nepal-based only)",
      description: "Includes both registry-verified agencies and self-reported website claims.",
      primaryValue: transparency.taanAnyDisclosurePct,
      displayValue: `${transparency.taanAnyDisclosurePct}%`,
      countText: `${transparency.taanAnyDisclosureCount} of ${transparency.localOperators}`,
      localText: `${transparency.taanAnyDisclosurePct}% (${transparency.taanAnyDisclosureCount}/${transparency.localOperators})`,
      intlText: "N/A",
      barColor: "navy",
    },
    ...transparency.operatorMetrics.map((m) => ({
      label: m.label,
      description: m.description,
      primaryValue: m.overallPct,
      displayValue: `${m.overallPct}%`,
      countText: `${m.overallCount} of ${m.overallTotal}`,
      localText: `${m.localPct}% (${m.localCount}/${m.localTotal})`,
      intlText: `${m.intlPct}% (${m.intlCount}/${m.intlTotal})`,
      barColor: (m.key === "any_verified_registry" ? "teal" : "navy") as "teal" | "navy",
    })),
  ];

  const transparencyPkgRows: MetricBarRow[] = transparency.packageMetrics.map((m) => ({
    label: m.label,
    description: m.description,
    primaryValue: m.overallPct,
    displayValue: `${m.overallPct}%`,
    countText: `${m.overallCount} of ${m.overallTotal}`,
    localText: `${m.localPct}% (${m.localCount}/${m.localTotal})`,
    intlText: `${m.intlPct}% (${m.intlCount}/${m.intlTotal})`,
    barColor: "terracotta",
  }));

  const censusToMetricRows = (
    items: ReturnType<typeof computeOperatorCensusStats>["geographyRows"],
    barColor: "navy" | "teal" | "terracotta",
    denomLabel: string
  ): MetricBarRow[] =>
    items.map((item) => ({
      label: item.label,
      description: item.note,
      primaryValue: item.sharePct,
      displayValue: `${item.count}`,
      countText: `${item.sharePct}% of ${denomLabel}`,
      barColor,
    }));

  const heroSampleText = isMultiRoute
    ? `Sample: ${multiStats.totalPackages} priced packages across 4 routes`
    : isEbcIndex || isLocalVsIntl
    ? `Sample: ${ebcStats.sampleSize} operators with published EBC rates`
    : `Sample: ${dataset.companies.length} audited operators (${census.totalPackages} priced packages)`;

  const relatedStudies = RESEARCH_STUDIES.filter((s) => s.slug !== meta.slug).slice(0, 2);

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
            <span className="text-white font-medium">{meta.breadcrumbLabel}</span>
          </nav>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              {meta.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{meta.shortDesc}</p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 pt-1">
            <span>Updated {RESEARCH_UPDATED_LABEL}</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span className="tabular-nums">{heroSampleText}</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Public records only</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* === EBC & Local vs Intl === */}
        {(isEbcIndex || isLocalVsIntl) && (
          <>
            <section
              aria-label="Key findings"
              className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
            >
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Avg. advertised EBC</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
                  {formatUsd(ebcStats.avgStickerUsd)}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Avg. estimated all-in</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
                  ~{formatUsd(ebcStats.avgNormalizedUsd)}
                </div>
              </div>
              <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
                <div className="text-xs font-medium text-stone-500">Avg. added costs</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
                  +{formatUsd(ebcStats.avgGapUsd)}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Local vs. intl avg.</div>
                <div className="font-heading font-bold text-lg sm:text-xl text-[#0D6E6E] tabular-nums pt-0.5">
                  ~{formatUsd(ebcStats.localAvgNormalizedUsd)} vs. ~
                  {formatUsd(ebcStats.intlAvgNormalizedUsd)}
                </div>
              </div>
            </section>

            <ResearchChartBlock
              title={
                isEbcIndex
                  ? "Advertised EBC price vs. estimated all-in cost (USD)"
                  : "Nepal-based vs. international brand average (EBC, USD)"
              }
              subtitle={`2027 standard cost estimate · Public-record audit updated ${RESEARCH_UPDATED_LABEL} · Sorted low to high by all-in cost.`}
              rows={isEbcIndex ? ebcRows : localVsIntlSummaryRows}
              citationText={`Source: Trekking Companies Nepal — ${meta.title} (2027 standard cost estimate, n=${ebcStats.sampleSize} operators, updated ${RESEARCH_UPDATED_LABEL}).`}
            />

            {isLocalVsIntl && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
                  <div className="space-y-1">
                    <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
                      Direct Nepal operators
                    </h2>
                    <p className="text-xs text-stone-500">
                      Sample average: ~{formatUsd(ebcStats.localAvgNormalizedUsd)} (
                      {ebcStats.localCount} operators)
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
                      Sample average: ~{formatUsd(ebcStats.intlAvgNormalizedUsd)} (
                      {ebcStats.intlCount} operators)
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

            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
                  Operators included in this sample ({ebcStats.sampleSize})
                </h2>
                <Link
                  href="/companies/"
                  className="text-sm font-semibold text-[#0D6E6E] hover:underline"
                >
                  Browse all {dataset.companies.length} operators →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {ebcStats.rows.map((r) => (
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
          </>
        )}

        {/* === Study: Annapurna, Manaslu & Langtang Price Index === */}
        {isMultiRoute && (
          <>
            <section
              aria-label="Key findings"
              className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
            >
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Packages compared</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
                  {multiStats.totalPackages}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Avg. added costs</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
                  +{formatUsd(multiStats.avgGapUsd)}
                </div>
              </div>
              <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
                <div className="text-xs font-medium text-stone-500">Headline price inversions</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0D6E6E] tabular-nums">
                  {multiStats.inversionCount}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">
                  Widest range ({multiStats.widestRouteName})
                </div>
                <div className="font-heading font-bold text-lg sm:text-xl text-[#0C1E2E] tabular-nums pt-0.5">
                  {formatUsd(multiStats.widestRouteMinUsd)}–{formatUsd(multiStats.widestRouteMaxUsd)}
                </div>
              </div>
            </section>

            <ResearchChartBlock
              title="Average advertised vs. estimated all-in cost by route (USD)"
              subtitle={`2027 standard cost estimates across ${multiStats.totalPackages} packages on 4 major non-Everest routes · Updated ${RESEARCH_UPDATED_LABEL}.`}
              rows={multiRouteSummaryRows}
              citationText={`Source: Trekking Companies Nepal — ${meta.title} (n=${multiStats.totalPackages} packages across 4 routes, updated ${RESEARCH_UPDATED_LABEL}).`}
            />

            {multiStats.bestInversion && (
              <section className="bg-[#0C1E2E] rounded-2xl p-6 sm:p-7 text-white space-y-3">
                <div className="text-xs font-semibold text-teal-200">
                  Why headline quotes can be misleading
                </div>
                <h2 className="font-heading font-bold text-xl text-white">
                  Example on {multiStats.bestInversion.routeName}: a higher headline price saves ~
                  {formatUsd(multiStats.bestInversion.allInSavingsUsd)} all-in
                </h2>
                <p className="text-sm text-slate-200 leading-relaxed max-w-3xl">
                  <Link
                    href={`/companies/${multiStats.bestInversion.lowerAdvertisedSlug}/`}
                    className="underline font-semibold text-white hover:text-teal-200"
                  >
                    {multiStats.bestInversion.lowerAdvertisedBrand}
                  </Link>{" "}
                  advertises{" "}
                  <strong className="tabular-nums">
                    {formatUsd(multiStats.bestInversion.lowerAdvertisedUsd)}
                  </strong>{" "}
                  but comes to{" "}
                  <strong className="tabular-nums">
                    ~{formatUsd(multiStats.bestInversion.lowerAdvertisedAllInUsd)}
                  </strong>{" "}
                  after adding excluded trail costs. By contrast,{" "}
                  <Link
                    href={`/companies/${multiStats.bestInversion.higherAdvertisedSlug}/`}
                    className="underline font-semibold text-white hover:text-teal-200"
                  >
                    {multiStats.bestInversion.higherAdvertisedBrand}
                  </Link>{" "}
                  advertises{" "}
                  <strong className="tabular-nums">
                    {formatUsd(multiStats.bestInversion.higherAdvertisedUsd)}
                  </strong>{" "}
                  yet estimates{" "}
                  <strong className="tabular-nums">
                    ~{formatUsd(multiStats.bestInversion.higherAdvertisedAllInUsd)}
                  </strong>{" "}
                  all-in.
                </p>
              </section>
            )}

            <div className="space-y-8">
              {multiStats.buckets.map((bucket) => (
                <section
                  key={bucket.routeSlug}
                  className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-5 sm:p-7 space-y-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
                        {bucket.routeName} ({bucket.sampleSize} packages)
                      </h2>
                      <p className="text-xs sm:text-sm text-stone-600 tabular-nums">
                        Average advertised {formatUsd(bucket.avgAdvertisedUsd)} → estimated all-in ~
                        {formatUsd(bucket.avgAllInUsd)} (average added extras +
                        {formatUsd(bucket.avgGapUsd)}).
                      </p>
                    </div>
                    <Link
                      href={`/best/${bucket.routeSlug}/`}
                      className="text-sm font-semibold text-[#0D6E6E] hover:underline"
                    >
                      Open {bucket.shortName} hub →
                    </Link>
                  </div>

                  <div className="overflow-x-auto border border-stone-200 rounded-xl">
                    <table className="w-full text-xs sm:text-sm border-collapse min-w-[540px]">
                      <thead>
                        <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs font-semibold text-[#0C1E2E]">
                          <th scope="col" className="py-3 px-4">Operator</th>
                          <th scope="col" className="py-3 px-4 text-right">Days</th>
                          <th scope="col" className="py-3 px-4 text-right">Advertised</th>
                          <th scope="col" className="py-3 px-4 text-right">Typical extras</th>
                          <th scope="col" className="py-3 px-4 text-right">Estimated all-in</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100 tabular-nums">
                        {bucket.rows.map(({ company, pkg }) => (
                          <tr key={pkg.id} className="bg-white">
                            <td className="py-3 px-4 font-semibold text-[#0C1E2E]">
                              <Link
                                href={`/companies/${company.slug}/`}
                                className="inline-flex items-center gap-2 hover:text-[#0D6E6E] hover:underline"
                              >
                                <CompanyLogo slug={company.slug} name={company.brandName} size={24} />
                                <span>{company.brandName}</span>
                              </Link>
                            </td>
                            <td className="py-3 px-4 text-right text-stone-600">
                              {pkg.durationDays}
                            </td>
                            <td className="py-3 px-4 text-right text-stone-700">
                              {formatUsd(pkg.advertisedPriceUsd)}
                            </td>
                            <td className="py-3 px-4 text-right text-[#C85A32] font-semibold">
                              +{formatUsd(pkg.normalization.gapUsd)}
                            </td>
                            <td className="py-3 px-4 text-right font-bold text-[#0C1E2E]">
                              ~{formatUsd(pkg.normalization.normalizedAllInUsd)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>
          </>
        )}

        {/* === Study: Nepal Trekking Transparency Report === */}
        {isTransparency && (
          <>
            <section
              aria-label="Key findings"
              className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
            >
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Operators audited</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
                  {transparency.totalOperators}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Nepal TAAN verified</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0D6E6E] tabular-nums">
                  {transparency.taanVerifiedPct}%
                </div>
              </div>
              <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
                <div className="text-xs font-medium text-stone-500">Publish upfront prices</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
                  {transparency.publishedPricingPct}%
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Itemized inclusions</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
                  {transparency.itemizedPricingPct}%
                </div>
              </div>
            </section>

            <ResearchMetricBarBlock
              title="Operator disclosure & registry verification rates"
              subtitle={`Public-record audit across ${transparency.localOperators} Nepal-based operators and ${transparency.intlOperators} international brands · Updated ${RESEARCH_UPDATED_LABEL}.`}
              rows={transparencyRows}
              mode="comparison"
              citationText={`Source: Trekking Companies Nepal — ${meta.title} (n=${transparency.totalOperators} operators, updated ${RESEARCH_UPDATED_LABEL}).`}
            />

            <ResearchMetricBarBlock
              title="Staffing & flight-delay policy disclosures (across priced packages)"
              subtitle={`Share of ${transparency.totalPackages} audited package pages stating concrete porter ratios and domestic flight contingency notes.`}
              rows={transparencyPkgRows}
              mode="comparison"
              citationText={`Source: Trekking Companies Nepal — ${meta.title} (n=${transparency.totalPackages} packages, updated ${RESEARCH_UPDATED_LABEL}).`}
            />

            <section className="bg-[#0D6E6E]/10 border border-[#0D6E6E]/25 rounded-2xl p-6 space-y-2 text-sm text-[#0C1E2E] leading-relaxed">
              <div className="inline-flex items-center gap-2 font-heading font-bold text-base">
                <ShieldCheck className="w-5 h-5 text-[#0D6E6E]" aria-hidden="true" />
                Why &ldquo;Not published&rdquo; does not mean unlicensed
              </div>
              <p className="text-stone-700">
                Missing records reflect what could be corroborated on open public websites and online
                directories such as TAAN and TAAN Gandaki — never an accusation of being unlicensed.
                Some agencies register under a slightly different corporate name or keep policies in
                emailed PDFs. Operators can submit primary registry proof anytime via{" "}
                <Link
                  href="/editorial/corrections/"
                  className="text-[#0D6E6E] font-semibold hover:underline"
                >
                  Corrections &amp; Right of Reply
                </Link>
                .
              </p>
            </section>

            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
                  Operators with officially verified registry records ({transparency.anyVerifiedCount})
                </h2>
                <Link href="/verify/" className="text-sm font-semibold text-[#0D6E6E] hover:underline">
                  Open Credential Checker →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {transparency.verifiedOperators.map((op) => (
                  <Link
                    key={op.slug}
                    href={`/companies/${op.slug}/`}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium pl-1.5 pr-3.5 py-1.5 rounded-full bg-white border border-stone-200 hover:border-[#0D6E6E] text-[#0C1E2E] transition-colors"
                  >
                    <CompanyLogo slug={op.slug} name={op.brandName} size={22} />
                    <span>{op.brandName}</span>
                  </Link>
                ))}
              </div>
            </section>
          </>
        )}

        {/* === Study: Nepal Trekking Operator Census === */}
        {isCensus && (
          <>
            <section
              aria-label="Key findings"
              className="-mt-12 relative z-10 bg-white rounded-2xl border border-stone-200 shadow-[0_6px_20px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden"
            >
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Total operators</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#0C1E2E] tabular-nums">
                  {census.totalOperators}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Nepal vs. International</div>
                <div className="font-heading font-bold text-xl sm:text-2xl text-[#0D6E6E] tabular-nums pt-0.5">
                  {census.nepalOperators} vs. {census.intlOperators}
                </div>
              </div>
              <div className="p-5 space-y-1 border-r lg:border-r-0 border-stone-200">
                <div className="text-xs font-medium text-stone-500">Kathmandu vs. Pokhara</div>
                <div className="font-heading font-bold text-xl sm:text-2xl text-[#0C1E2E] tabular-nums pt-0.5">
                  {census.kathmanduCount} vs. {census.pokharaCount}
                </div>
              </div>
              <div className="p-5 space-y-1">
                <div className="text-xs font-medium text-stone-500">Women-led operators</div>
                <div className="font-heading font-bold text-2xl sm:text-[26px] text-[#C85A32] tabular-nums">
                  {census.womenLedCount}
                </div>
              </div>
            </section>

            <ResearchMetricBarBlock
              title="Headquarters geography"
              subtitle={`Distribution of ${census.totalOperators} audited trekking operators by registered head office location.`}
              rows={censusToMetricRows(census.geographyRows, "navy", `${census.totalOperators} operators`)}
              mode="count"
              citationText={`Source: Trekking Companies Nepal — ${meta.title} (n=${census.totalOperators} operators, updated ${RESEARCH_UPDATED_LABEL}).`}
            />

            <ResearchMetricBarBlock
              title="Operator business model"
              subtitle="Direct ground operators in Nepal compared with overseas brands working through local partners or owned branches."
              rows={censusToMetricRows(census.roleRows, "teal", `${census.totalOperators} operators`)}
              mode="count"
            />

            <ResearchMetricBarBlock
              title="Founding era (where publicly disclosed)"
              subtitle="Operators grouped by publicly stated founding decade; unstated years are tracked separately."
              rows={censusToMetricRows(census.foundingRows, "navy", `${census.totalOperators} operators`)}
              mode="count"
            />

            <ResearchMetricBarBlock
              title="Canonical route coverage (operators listing each trek)"
              subtitle="Count of audited operators offering each of the 7 canonical routes; notes show how many publish 2027 USD pricing."
              rows={censusToMetricRows(census.routeRows, "teal", `${census.totalOperators} operators`)}
              mode="count"
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResearchMetricBarBlock
                title="Budget positioning"
                subtitle="Primary price segment of each audited operator."
                rows={censusToMetricRows(census.budgetRows, "terracotta", `${census.totalOperators} operators`)}
                mode="count"
              />
              <ResearchMetricBarBlock
                title="Lodge & accommodation tier"
                subtitle="Typical trail accommodation standard across audited itineraries."
                rows={censusToMetricRows(census.lodgeRows, "navy", `${census.totalOperators} operators`)}
                mode="count"
              />
            </div>
          </>
        )}

        {/* Open dataset download strip on every study */}
        <OpenDataStrip />

        {/* Methodology & limitations */}
        <section className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] p-6 sm:p-7 space-y-3 text-sm text-stone-600 leading-relaxed">
          <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
            Methodology &amp; limitations
          </h2>
          <p>
            Price-adjusted studies apply our public 2027 standard allowance table, adding baseline
            route costs whenever domestic flights, Ramechhap transfers, statutory permits, daily
            trail meals, pre/post city hotels, airport transfers, trail extras, or customary tips
            are excluded or left undocumented.
          </p>
          <p>
            <strong className="text-[#0C1E2E]">Data sourcing note:</strong> Figures are compiled
            strictly from publicly accessible operator websites and online institutional registries
            across {dataset.companies.length} real operators ({census.totalPackages} priced packages;
            quote-only operators are excluded from numerical averages). Read the full{" "}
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

        {/* Cross-link strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {relatedStudies.map((rel) => (
            <Link
              key={rel.slug}
              href={`/research/${rel.slug}/`}
              className="group bg-white rounded-2xl border border-stone-200 hover:border-[#0D6E6E] p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] transition-all flex flex-col justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="text-xs font-medium text-stone-500">{rel.category}</div>
                <div className="font-heading font-bold text-base text-[#0C1E2E] group-hover:text-[#0D6E6E]">
                  {rel.title}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D6E6E]">
                Read study <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </Link>
          ))}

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

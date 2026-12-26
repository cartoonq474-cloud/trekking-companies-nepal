import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Calculator, CheckCircle2, ChevronDown, Scale } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { CompareToggleButton } from "@/components/CompareToggleButton";
import { formatAuditDate } from "@/lib/data/companyProfile";
import {
  COMPARISON_GROUPS,
  COMPARISON_ROWS,
  getLowestPricedSlug,
  pickMatchupDisplayRoute,
  toComparisonItem,
  type ComparisonItem,
  type ComparisonRowSpec,
} from "@/lib/data/comparison";
import { CURATED_MATCHUPS, getMatchupBySlug } from "@/lib/data/matchups";
import { loadDataset } from "@/lib/data/repository";
import { buildMatchupArticleGraph } from "@/lib/schema/jsonLd";
import { formatUsd } from "@/lib/utils";

export function generateStaticParams() {
  return CURATED_MATCHUPS.map((m) => ({ matchup: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ matchup: string }>;
}): Promise<Metadata> {
  const { matchup: slug } = await params;
  const matchup = getMatchupBySlug(slug);
  if (!matchup) return {};
  return {
    title: `${matchup.title} — Head-to-Head Comparison`,
    description: matchup.metaDescription,
    alternates: { canonical: `/compare/${matchup.slug}/` },
  };
}

function getStatusPillClass(val: string): string {
  const lower = val.toLowerCase();
  if (lower === "included" || lower.includes("— verified") || lower === "verified") {
    return "bg-emerald-50 text-emerald-800 border-emerald-200";
  }
  if (lower === "excluded") {
    return "bg-orange-50 text-[#9A3D1D] border-orange-200";
  }
  if (lower === "optional add-on") {
    return "bg-amber-50 text-amber-800 border-amber-200";
  }
  if (lower.includes("company-reported")) {
    return "bg-sky-50 text-sky-900 border-sky-200";
  }
  return "bg-stone-100 text-stone-600 border-stone-200";
}

function renderMatchupCell(row: ComparisonRowSpec, item: ComparisonItem, isLowest: boolean) {
  const val = row.getValue(item);

  if (row.kind === "status") {
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusPillClass(val)}`}
      >
        {val}
      </span>
    );
  }

  if (row.kind === "price_all_in") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <span
          className={`font-heading font-bold text-base tabular-nums ${
            isLowest ? "text-[#0D6E6E]" : "text-[#0C1E2E]"
          }`}
        >
          {val}
        </span>
        {isLowest && (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#0D6E6E]/10 text-[#0D6E6E]">
            Lowest in pair
          </span>
        )}
      </div>
    );
  }

  if (row.kind === "price_added") {
    const hasAdded = item.addedEbcUsd !== null && item.addedEbcUsd > 0;
    return (
      <span className={`tabular-nums font-medium ${hasAdded ? "text-[#C85A32]" : "text-stone-500"}`}>
        {val}
      </span>
    );
  }

  if (row.kind === "price_advertised") {
    return <span className="tabular-nums font-medium text-[#0C1E2E]">{val}</span>;
  }

  if (row.kind === "completeness") {
    return (
      <div className="space-y-1.5 max-w-[140px]">
        <span className="text-sm font-semibold text-[#0C1E2E] tabular-nums">{val}</span>
        <div className="w-full h-1.5 rounded-full bg-stone-200 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#0D6E6E]"
            style={{ width: `${Math.min(100, Math.max(0, item.completenessPct))}%` }}
          />
        </div>
      </div>
    );
  }

  return <span className="text-stone-700 leading-snug">{val}</span>;
}

export default async function EditorialMatchupPage({
  params,
}: {
  params: Promise<{ matchup: string }>;
}) {
  const { matchup: slug } = await params;
  const matchup = getMatchupBySlug(slug);
  if (!matchup) notFound();

  const dataset = loadDataset();
  const compA = dataset.companies.find((c) => c.slug === matchup.slugA);
  const compB = dataset.companies.find((c) => c.slug === matchup.slugB);
  if (!compA || !compB) notFound();

  const itemA = toComparisonItem(compA);
  const itemB = toComparisonItem(compB);
  const lowestSlug = getLowestPricedSlug([itemA, itemB]);
  const displayRoute = pickMatchupDisplayRoute(compA, compB);
  const companyMap = new Map(dataset.companies.map((c) => [c.slug, c]));
  const otherMatchups = CURATED_MATCHUPS.filter((m) => m.slug !== matchup.slug);

  const jsonLd = buildMatchupArticleGraph({
    slug: matchup.slug,
    title: matchup.title,
    description: matchup.metaDescription,
    datePublished: matchup.updatedAt,
    dateModified: matchup.updatedAt,
    faqs: matchup.faqs,
  });

  return (
    <div className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Dark Navy Head-to-Head Hero */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container max-w-5xl pt-8 pb-20 space-y-5">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap items-center gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/compare/" className="hover:text-white hover:underline">
              Compare
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">{matchup.title}</span>
          </nav>

          {/* Logo vs Logo lockup */}
          <div className="flex items-center gap-3 pt-1">
            <CompanyLogo slug={compA.slug} name={compA.brandName} size={56} onDark />
            <span className="text-xs font-heading font-semibold text-slate-300 bg-white/10 border border-white/15 px-2.5 py-1 rounded-full">
              vs
            </span>
            <CompanyLogo slug={compB.slug} name={compB.brandName} size={56} onDark />
          </div>

          <div className="max-w-3xl space-y-3">
            <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
              {matchup.title}
            </h1>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              {matchup.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
            <span>Updated {formatAuditDate(matchup.updatedAt)}</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>Public-records comparison</span>
            <span className="hidden sm:inline text-white/30" aria-hidden="true">
              •
            </span>
            <span>2027 standard cost estimates</span>
          </div>
        </div>
      </header>

      <div className="tcn-container max-w-5xl pb-14 space-y-10">
        {/* 2. Overlapping Operator Snapshot Cards */}
        <section
          aria-label="Operator snapshots"
          className="-mt-12 relative z-10 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {[
            { comp: compA, item: itemA, pkg: displayRoute.pkgA },
            { comp: compB, item: itemB, pkg: displayRoute.pkgB },
          ].map(({ comp, item, pkg }) => {
            const isLowest = displayRoute.lowestSlug === comp.slug;
            const hasPrice = pkg !== null;
            const advertisedUsd = pkg ? pkg.normalization.advertisedPriceUsd : 0;
            const allInUsd = pkg ? pkg.normalization.normalizedAllInUsd : 0;
            const addedUsd = hasPrice ? Math.max(0, allInUsd - advertisedUsd) : 0;
            const basePct = hasPrice
              ? Math.max(8, Math.round((advertisedUsd / displayRoute.maxBarUsd) * 100))
              : 0;
            const addedPct = hasPrice
              ? Math.round((addedUsd / displayRoute.maxBarUsd) * 100)
              : 0;

            return (
              <div
                key={comp.slug}
                className={`bg-white rounded-2xl border shadow-[0_6px_20px_rgba(12,30,46,0.08)] p-5 sm:p-6 flex flex-col justify-between gap-5 ${
                  isLowest ? "border-[#0D6E6E]/40" : "border-stone-200"
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <CompanyLogo slug={comp.slug} name={comp.brandName} size={44} />
                      <div className="min-w-0">
                        <Link
                          href={`/companies/${comp.slug}/`}
                          className="font-heading font-bold text-lg text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline block truncate"
                        >
                          {comp.brandName}
                        </Link>
                        <div className="text-xs text-stone-600 truncate">{item.hqLabel}</div>
                      </div>
                    </div>
                    {isLowest && (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#0D6E6E]/10 text-[#0D6E6E] shrink-0">
                        Lowest in pair
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FAF8F5] text-[#0C1E2E] border border-stone-200">
                      {item.roleLabel}
                    </span>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusPillClass(item.registryLabel)}`}
                    >
                      {item.registryLabel}
                    </span>
                  </div>

                  {/* Stacked Route Price Bar or honest quote-only box */}
                  {hasPrice ? (
                    <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-4 space-y-2.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-xs font-medium text-stone-600">
                          Estimated all-in {displayRoute.routeShortLabel}
                        </span>
                        <span
                          className={`font-heading font-bold text-xl tabular-nums ${
                            isLowest ? "text-[#0D6E6E]" : "text-[#0C1E2E]"
                          }`}
                        >
                          ~{formatUsd(allInUsd)}
                        </span>
                      </div>
                      <div className="w-full h-3 rounded-full bg-stone-200/80 overflow-hidden flex">
                        <div
                          className="h-full bg-[#0C1E2E]"
                          style={{ width: `${basePct}%` }}
                          title={`Advertised base: ${formatUsd(advertisedUsd)}`}
                        />
                        {addedPct > 0 && (
                          <div
                            className="h-full bg-[#C85A32]"
                            style={{ width: `${addedPct}%` }}
                            title={`Typical added costs: +${formatUsd(addedUsd)}`}
                          />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums">
                        <span className="inline-flex items-center gap-1.5 text-stone-700">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#0C1E2E]" aria-hidden="true" />
                          Advertised {formatUsd(advertisedUsd)}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#9A3D1D] font-medium">
                          <span className="w-2.5 h-2.5 rounded-sm bg-[#C85A32]" aria-hidden="true" />
                          +{formatUsd(addedUsd)} typical extras
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-4 space-y-1">
                      <div className="font-heading font-bold text-base text-[#0C1E2E]">
                        Prices on request
                      </div>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Custom quote-only pricing. No fixed {displayRoute.routeName} USD rate is
                        published online.
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <CompareToggleButton
                    slug={comp.slug}
                    brandName={comp.brandName}
                    operatorRole={comp.operatorRole}
                  />
                  <Link
                    href={`/companies/${comp.slug}/`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[#0D6E6E] hover:underline"
                  >
                    View profile
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            );
          })}
        </section>

        {/* 3. Verdict + Key Differences */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 bg-[#0C1E2E] text-white rounded-2xl p-6 sm:p-7 space-y-3">
            <h2 className="font-heading font-bold text-lg text-white">Bottom line</h2>
            <p className="text-sm sm:text-[15px] text-slate-200 leading-relaxed">
              {matchup.verdictSummary}
            </p>
          </div>
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 sm:p-7 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-3">
            <h2 className="font-heading font-bold text-lg text-[#0C1E2E]">
              Key differences at a glance
            </h2>
            <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
              {matchup.keyDifferences.map((diff) => (
                <li key={diff} className="flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#0D6E6E] shrink-0 mt-2"
                    aria-hidden="true"
                  />
                  <span>{diff}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. Native Grouped Side-by-Side Table */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Side-by-side comparison
            </h2>
            <p className="text-sm text-stone-600">
              Standardized attributes pulled directly from each operator&apos;s public-record
              profile.
            </p>
          </div>

          <div className="overflow-x-auto bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)]">
            <table className="w-full text-xs sm:text-sm border-separate border-spacing-0 min-w-[600px]">
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="p-4 text-left align-bottom w-1/3 bg-[#FAF8F5] border-b border-r border-stone-200 font-heading font-bold text-xs sm:text-sm text-[#0C1E2E]"
                  >
                    Comparison criteria
                  </th>
                  {[
                    { comp: compA, item: itemA },
                    { comp: compB, item: itemB },
                  ].map(({ comp, item }) => (
                    <th
                      key={comp.slug}
                      scope="col"
                      className={`p-4 text-left align-middle w-1/3 bg-white border-b border-r last:border-r-0 border-stone-200 ${
                        lowestSlug === item.slug ? "border-t-2 border-t-[#0D6E6E]" : ""
                      }`}
                    >
                      <Link
                        href={`/companies/${comp.slug}/`}
                        className="inline-flex items-center gap-2.5 group"
                      >
                        <CompanyLogo slug={comp.slug} name={comp.brandName} size={28} />
                        <span className="font-heading font-bold text-sm text-[#0C1E2E] group-hover:text-[#0D6E6E] transition-colors">
                          {comp.brandName}
                        </span>
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON_GROUPS.map((groupName) => {
                  const rows = COMPARISON_ROWS.filter((r) => r.group === groupName);
                  return (
                    <FragmentGroup key={groupName} title={groupName}>
                      {rows.map((row) => (
                        <tr key={row.id} className="bg-white">
                          <th
                            scope="row"
                            className="p-3.5 sm:px-4 text-left font-medium text-stone-600 bg-[#FAF8F5]/60 border-b border-r border-stone-200 align-top"
                          >
                            {row.label}
                          </th>
                          {[itemA, itemB].map((item) => {
                            const isLowestCell =
                              row.kind === "price_all_in" && lowestSlug === item.slug;
                            return (
                              <td
                                key={`${row.id}-${item.slug}`}
                                className={`p-3.5 sm:px-4 border-b border-r last:border-r-0 border-stone-200 align-top ${
                                  isLowestCell ? "bg-[#0D6E6E]/5" : ""
                                }`}
                              >
                                {renderMatchupCell(row, item, lowestSlug === item.slug)}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </FragmentGroup>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. Choose A vs Choose B Split Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            { comp: compA, points: matchup.chooseAIf, accent: "text-emerald-700" },
            { comp: compB, points: matchup.chooseBIf, accent: "text-[#0D6E6E]" },
          ].map(({ comp, points, accent }) => (
            <div
              key={comp.slug}
              className="bg-white border border-stone-200 rounded-2xl p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4"
            >
              <div className="flex items-center gap-3">
                <CompanyLogo slug={comp.slug} name={comp.brandName} size={36} />
                <h2 className="font-heading font-bold text-base sm:text-lg text-[#0C1E2E] leading-snug">
                  Choose {comp.brandName} if&hellip;
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-stone-700 leading-relaxed">
                {points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5">
                    <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${accent}`} aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* 6. Split-Layout FAQs */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
          <div className="lg:col-span-4 space-y-2">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E] tracking-tight">
              Common questions
            </h2>
            <p className="text-sm text-stone-600 leading-relaxed">
              Quick answers about pricing differences, inclusions, and registrations for these two
              operators.
            </p>
          </div>
          <div className="lg:col-span-8 space-y-3">
            {matchup.faqs.map((faq, idx) => (
              <details
                key={faq.question}
                open={idx === 0}
                className="bg-white border border-stone-200 rounded-2xl p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] group"
              >
                <summary className="font-heading font-bold text-sm sm:text-base text-[#0C1E2E] cursor-pointer list-none flex items-center justify-between gap-3">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#0D6E6E] shrink-0 transition-transform group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-sm text-stone-600 leading-relaxed mt-3">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 7. Action Strip + Other 4 Curated Matchups */}
        <section className="space-y-6 pt-2">
          <div className="bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="font-heading font-bold text-base text-[#0C1E2E]">
                Add a third operator or check your own quote
              </div>
              <p className="text-sm text-stone-600">
                Open this pair inside the interactive table or compare an emailed PDF quote line by
                line.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link
                href={`/compare/?ids=${matchup.slugA},${matchup.slugB}`}
                className="inline-flex items-center gap-1.5 bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
              >
                <Scale className="w-4 h-4" aria-hidden="true" />
                Open in 3-way comparator →
              </Link>
              <Link
                href="/tools/cost-calculator/"
                className="inline-flex items-center gap-1.5 border border-stone-200 hover:border-[#0D6E6E] bg-white text-[#0C1E2E] text-sm font-semibold px-4 py-2.5 rounded-full transition-colors"
              >
                <Calculator className="w-4 h-4 text-[#0D6E6E]" aria-hidden="true" />
                Estimate a custom quote →
              </Link>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-heading font-bold text-xl text-[#0C1E2E]">
              More head-to-head matchups
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {otherMatchups.map((m) => {
                const otherA = companyMap.get(m.slugA);
                const otherB = companyMap.get(m.slugB);
                return (
                  <Link
                    key={m.slug}
                    href={`/compare/${m.slug}/`}
                    className="group bg-white border border-stone-200 hover:border-[#0D6E6E] rounded-2xl p-4 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-md transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      {otherA && otherB && (
                        <div className="flex items-center gap-1.5">
                          <CompanyLogo slug={otherA.slug} name={otherA.brandName} size={28} />
                          <span className="text-[11px] text-stone-400">vs</span>
                          <CompanyLogo slug={otherB.slug} name={otherB.brandName} size={28} />
                        </div>
                      )}
                      <div className="font-heading font-bold text-sm text-[#0C1E2E] group-hover:text-[#0D6E6E] leading-snug">
                        {m.title}
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#0D6E6E]">Read comparison →</span>
                  </Link>
                );
              })}
            </div>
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

function FragmentGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <tr className="bg-[#FAF8F5]">
        <td
          colSpan={3}
          className="px-4 py-2.5 font-heading font-bold text-xs sm:text-sm text-[#0C1E2E] border-b border-stone-200"
        >
          {title}
        </td>
      </tr>
      {children}
    </>
  );
}

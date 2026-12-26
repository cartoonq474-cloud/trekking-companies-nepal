import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Calendar, Mountain, ShieldAlert, Trees } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { CompareToggleButton } from "@/components/CompareToggleButton";
import { buildBestHubView } from "@/lib/data/bestHub";
import { DIRECTORY_ROUTE_MAP } from "@/lib/data/directory";
import { BEST_HUBS, getBestHubBySlug } from "@/lib/data/hubs";
import { ROUTE_PHOTOS } from "@/lib/data/photos";
import { loadDataset } from "@/lib/data/repository";
import { buildBestHubGraph } from "@/lib/schema/jsonLd";
import { formatUsd } from "@/lib/utils";

export function generateStaticParams() {
  return BEST_HUBS.map((h) => ({ segment: h.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segment: string }>;
}): Promise<Metadata> {
  const { segment } = await params;
  const hub = getBestHubBySlug(segment);
  if (!hub) return { title: "Hub Not Found" };
  return {
    title: hub.title,
    description: hub.summary,
    alternates: { canonical: `/best/${hub.slug}/` },
  };
}

export default async function BestSegmentHubPage({
  params,
}: {
  params: Promise<{ segment: string }>;
}) {
  const { segment } = await params;
  const hub = getBestHubBySlug(segment);
  if (!hub) notFound();

  const dataset = loadDataset();
  const matchingCompanies = dataset.companies.filter(hub.filter);
  const { rows, stats, routeMeta, relatedHubs } = buildBestHubView(hub, dataset);
  const routePhoto = hub.category === "route" ? ROUTE_PHOTOS[hub.slug] : undefined;

  const jsonLd = buildBestHubGraph(
    hub.title,
    `/best/${hub.slug}/`,
    matchingCompanies,
    hub.faqs
  );

  const priceColumnLabel =
    hub.category === "route" ? `${hub.shortTitle} all-in` : "Estimated all-in";

  return (
    <div className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Hero Band (Wikimedia photo for route hubs, dark navy gradient otherwise) */}
      {routePhoto ? (
        <header className="relative min-h-[340px] sm:min-h-[380px] flex items-end overflow-hidden bg-[#0C1E2E] text-white">
          <Image
            src={routePhoto.src}
            alt={routePhoto.alt}
            fill
            priority
            unoptimized
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(12,30,46,0.72) 0%, rgba(12,30,46,0.60) 50%, rgba(12,30,46,0.92) 100%)",
            }}
          />

          <div className="relative z-10 tcn-container pt-10 pb-20 space-y-4">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-200 flex flex-wrap gap-1.5">
              <Link href="/" className="hover:text-white hover:underline">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/companies/" className="hover:text-white hover:underline">
                Companies
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-white font-medium">{hub.shortTitle}</span>
            </nav>

            <div className="max-w-3xl space-y-3">
              <h1 className="font-heading font-bold text-3xl sm:text-4xl lg:text-[42px] text-white tracking-tight leading-[1.12]">
                {hub.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-100/95 leading-relaxed">
                {hub.summary}
              </p>
            </div>

            {routeMeta && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 border border-white/25 text-white tabular-nums">
                  <Mountain className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {routeMeta.maxAltitudeLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 border border-white/25 text-white tabular-nums">
                  <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {routeMeta.typicalDaysLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-white/15 border border-white/25 text-white">
                  <Trees className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  {routeMeta.protectedAreaName}
                </span>
                {routeMeta.restrictedArea && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/25 border border-amber-300/50 text-amber-100">
                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    Restricted area permit required
                  </span>
                )}
              </div>
            )}
          </div>

          <a
            href={routePhoto.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-block absolute bottom-16 right-4 z-10 text-[11px] text-white/90 hover:text-white bg-[#0C1E2E]/65 backdrop-blur-sm px-2.5 py-1 rounded-full underline decoration-white/30"
          >
            Photo: {routePhoto.author}, {routePhoto.license}
          </a>
        </header>
      ) : (
        <header
          className="text-white"
          style={{
            background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
          }}
        >
          <div className="tcn-container pt-8 pb-20 space-y-4">
            <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
              <Link href="/" className="hover:text-white hover:underline">
                Home
              </Link>
              <span aria-hidden="true">/</span>
              <Link href="/companies/" className="hover:text-white hover:underline">
                Companies
              </Link>
              <span aria-hidden="true">/</span>
              <span className="text-white font-medium">{hub.shortTitle}</span>
            </nav>

            <div className="max-w-3xl space-y-3">
              <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
                {hub.title}
              </h1>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed">{hub.summary}</p>
            </div>
          </div>
        </header>
      )}

      {/* 2. Overlapping 4-Column KPI Ribbon */}
      <section aria-label="Category summary" className="tcn-container relative z-20 -mt-12">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_8px_24px_rgba(12,30,46,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden">
          <div className="p-5">
            <div className="font-heading font-bold text-2xl sm:text-3xl text-[#0C1E2E] tabular-nums">
              {stats.count}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Matching companies{" "}
              <span className="text-slate-400 tabular-nums">of {stats.totalChecked}</span>
            </div>
          </div>

          <div className="p-5 border-l border-stone-200 lg:border-l-0">
            <div className="font-heading font-bold text-2xl sm:text-3xl text-[#0C1E2E] tabular-nums">
              {stats.localCount}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">Nepal-based operators</div>
          </div>

          <div className="p-5">
            <div className="font-heading font-bold text-2xl sm:text-3xl text-[#0C1E2E] tabular-nums">
              {stats.pricedCount} of {stats.count}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">With published prices</div>
          </div>

          <div className="p-5 border-l border-stone-200 lg:border-l-0">
            <div className="font-heading font-bold text-xl sm:text-2xl text-[#0D6E6E] tabular-nums leading-tight sm:leading-9">
              {stats.priceRangeLabel}
            </div>
            <div className="text-xs sm:text-sm text-slate-600 mt-0.5">Estimated all-in range</div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="tcn-container pt-10 pb-12 space-y-10">
        {/* 3. Qualifying Criteria + Related Lists */}
        <section className="space-y-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
                How companies qualify for this list
              </h2>
              <span className="text-xs text-slate-500">
                Checked 25 December 2026 from public sources · Nobody pays to be listed or ranked
              </span>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm text-slate-700 leading-relaxed">
              {hub.qualifyingCriteria.map((criterion) => (
                <li key={criterion} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-4 h-4 text-[#059669] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{criterion}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
            <span className="text-slate-500 mr-1">Related lists:</span>
            {relatedHubs.map((rel) => (
              <Link
                key={rel.slug}
                href={`/best/${rel.slug}/`}
                className="px-3 py-1 rounded-full bg-white border border-stone-200 text-[#0C1E2E] hover:border-[#0D6E6E] hover:text-[#0D6E6E] font-medium transition-colors"
              >
                {rel.shortTitle}
              </Link>
            ))}
            <Link
              href="/companies/"
              className="px-3 py-1 font-semibold text-[#0D6E6E] hover:underline"
            >
              All {stats.totalChecked} companies →
            </Link>
          </div>
        </section>

        {/* 4. Master Comparison Table (native <table>) */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
              At-a-glance comparison
            </h2>
            <span className="text-xs text-slate-500">
              Priced operators sorted low to high, followed by quote-only companies
            </span>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] overflow-hidden">
            <div className="max-h-[480px] overflow-auto">
              <table className="w-full text-sm border-collapse min-w-[680px]">
                <thead className="sticky top-0 z-10 bg-[#FAF8F5] border-b border-stone-200">
                  <tr className="text-left text-xs text-slate-500">
                    <th scope="col" className="py-3 pl-4 pr-3 font-medium">
                      Company
                    </th>
                    <th scope="col" className="py-3 pr-3 font-medium">
                      Type
                    </th>
                    <th scope="col" className="py-3 pr-3 font-medium">
                      Base
                    </th>
                    <th scope="col" className="py-3 pr-3 font-medium text-right">
                      Advertised
                    </th>
                    <th scope="col" className="py-3 pr-4 font-medium text-right">
                      {priceColumnLabel}
                    </th>
                    <th scope="col" className="py-3 pr-4 font-medium">
                      Best suited for
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {rows.map((row) => (
                    <tr key={row.slug} className="hover:bg-[#FAF8F5]/70 transition-colors">
                      <td className="py-2.5 pl-4 pr-3">
                        <Link
                          href={`/companies/${row.slug}/`}
                          className="inline-flex items-center gap-2.5 font-medium text-[#0C1E2E] hover:text-[#0D6E6E] hover:underline"
                        >
                          <CompanyLogo slug={row.slug} name={row.brandName} size={28} />
                          <span className="leading-tight">{row.brandName}</span>
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-600 whitespace-nowrap">
                        {row.isLocal ? "Nepal" : "International"}
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-600 whitespace-nowrap">
                        {row.hqCity}
                      </td>
                      <td className="py-2.5 pr-3 text-right text-slate-600 tabular-nums whitespace-nowrap">
                        {row.advertisedUsd !== null ? formatUsd(row.advertisedUsd) : "—"}
                      </td>
                      <td className="py-2.5 pr-4 text-right tabular-nums whitespace-nowrap">
                        {row.allInUsd !== null ? (
                          <span className="inline-flex items-baseline gap-1.5 justify-end">
                            <span className="font-semibold text-[#0C1E2E]">
                              ~{formatUsd(row.allInUsd)}
                            </span>
                            {row.addedUsd !== null && row.addedUsd > 0 && (
                              <span className="text-[11px] text-[#C85A32]">
                                (+{formatUsd(row.addedUsd)})
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-500">Prices on request</span>
                        )}
                      </td>
                      <td className="py-2.5 pr-4 text-xs text-slate-600 leading-snug max-w-[260px]">
                        {row.bestSuitedFor}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* 5. Matching Companies — Clutch-Style Horizontal Cards */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
              {stats.count} matching {stats.count === 1 ? "company" : "companies"}
            </h2>
            <p className="text-xs text-slate-500">
              Pin up to 3 operators to compare side by side.
            </p>
          </div>

          <div className="space-y-4">
            {rows.map((company) => {
              const verifiedLabels = company.verifiedCredentialLabels.slice(0, 3);
              const metaParts = [
                `${company.hqCity}, ${company.countryLabel}`,
                company.foundedYear ? `Est. ${company.foundedYear}` : null,
              ].filter(Boolean);
              const barScale = company.allInUsd ? Math.max(company.allInUsd, 1) : 1;
              const basePct =
                company.advertisedUsd !== null ? (company.advertisedUsd / barScale) * 100 : 0;
              const addPct = company.addedUsd !== null ? (company.addedUsd / barScale) * 100 : 0;

              return (
                <article
                  key={company.slug}
                  className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-[0_6px_18px_rgba(12,30,46,0.08)] hover:border-[#0D6E6E]/40 transition-all"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
                    {/* Identity & credentials */}
                    <div className="md:col-span-5 space-y-3 min-w-0">
                      <div className="flex items-start gap-3.5">
                        <CompanyLogo slug={company.slug} name={company.brandName} size={52} />
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-lg text-[#0C1E2E] leading-snug">
                            <Link
                              href={`/companies/${company.slug}/`}
                              className="hover:text-[#0D6E6E] hover:underline"
                            >
                              {company.brandName}
                            </Link>
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {metaParts.join(" · ")}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-[#0C1E2E] border border-stone-200">
                          {company.roleLabel}
                        </span>
                        {company.womenLed && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-[#0D6E6E] border border-teal-200">
                            Women-led
                          </span>
                        )}
                        {verifiedLabels.length > 0 ? (
                          verifiedLabels.map((label) => (
                            <span
                              key={label}
                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-[#059669] border border-emerald-200"
                            >
                              {label} verified
                            </span>
                          ))
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-50 text-slate-600 border border-stone-200">
                            Registrations self-reported
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-600 tabular-nums">
                        {company.groupSizeLabel} · {company.lodgeLabel} · {company.budgetLabel}
                      </p>
                    </div>

                    {/* Highlights, routes & completeness */}
                    <div className="md:col-span-4 space-y-3 min-w-0">
                      <p className="text-sm text-slate-700 leading-relaxed line-clamp-2">
                        {company.topStrength}
                      </p>

                      <div className="flex flex-wrap gap-1.5">
                        {company.routeSlugs.map((rs) => (
                          <span
                            key={rs}
                            className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#FAF8F5] text-slate-700 border border-stone-200"
                          >
                            {DIRECTORY_ROUTE_MAP[rs]?.shortLabel ?? rs}
                          </span>
                        ))}
                      </div>

                      <div className="space-y-1 pt-0.5">
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Public facts found</span>
                          <span className="font-semibold text-[#0C1E2E] tabular-nums">
                            {company.completenessPct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${company.completenessPct}%`,
                              backgroundColor:
                                company.completenessPct < 70 ? "#64748B" : "#0D6E6E",
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Price box & actions */}
                    <div className="md:col-span-3 space-y-3 md:border-l md:border-stone-100 md:pl-5">
                      {company.allInUsd !== null && company.advertisedUsd !== null ? (
                        <div className="bg-[#FAF8F5] rounded-xl p-3 border border-stone-200/80 space-y-2">
                          <div className="text-[11px] text-slate-500 truncate">
                            {company.priceRouteLabel}
                          </div>
                          <div className="font-heading font-bold text-lg text-[#0C1E2E] tabular-nums leading-none">
                            ~{formatUsd(company.allInUsd)}{" "}
                            <span className="text-xs font-normal text-slate-500">all-in</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-stone-200 overflow-hidden flex">
                            <div
                              className="h-full bg-[#0C1E2E]"
                              style={{ width: `${basePct}%` }}
                            />
                            {addPct > 0 && (
                              <div
                                className="h-full bg-[#C85A32]"
                                style={{ width: `${addPct}%` }}
                              />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 tabular-nums leading-tight">
                            Advertised {formatUsd(company.advertisedUsd)}
                            {company.addedUsd !== null && company.addedUsd > 0 && (
                              <span className="text-[#C85A32]">
                                {" "}
                                · +{formatUsd(company.addedUsd)} extras
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="bg-[#FAF8F5] rounded-xl p-3 border border-stone-200/80 space-y-1">
                          <div className="font-heading font-semibold text-sm text-[#0C1E2E]">
                            Prices on request
                          </div>
                          <p className="text-[11px] text-slate-500 leading-snug">
                            Custom quote itinerary
                          </p>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/companies/${company.slug}/`}
                          className="flex-1 inline-flex items-center justify-center bg-[#0C1E2E] hover:bg-[#132C42] text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap min-h-[36px]"
                        >
                          View profile →
                        </Link>
                        <CompareToggleButton
                          slug={company.slug}
                          brandName={company.brandName}
                          operatorRole={company.operatorRole}
                        />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 6. Common Questions (Split Layout) */}
        {hub.faqs.length > 0 && (
          <section className="pt-8 border-t border-stone-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
              <div className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-3">
                <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#0C1E2E]">
                  {hub.shortTitle} — common questions
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Key things to double-check before choosing a company from this list.
                </p>
                <p className="text-sm">
                  <Link href="/editorial/corrections/" className="text-[#0D6E6E] hover:underline">
                    Spot something outdated? Tell us →
                  </Link>
                </p>
              </div>

              <div className="lg:col-span-8 space-y-3">
                {hub.faqs.map((faq, idx) => (
                  <details
                    key={faq.question}
                    open={idx === 0}
                    className="bg-white rounded-xl border border-stone-200 px-5 py-4 shadow-[0_1px_2px_rgba(12,30,46,0.04)] group"
                  >
                    <summary className="font-heading font-semibold text-[15px] text-[#0C1E2E] cursor-pointer list-none flex items-center justify-between gap-4">
                      <span>{faq.question}</span>
                      <span
                        aria-hidden="true"
                        className="text-[#0D6E6E] text-xl leading-none shrink-0 group-open:rotate-45 transition-transform"
                      >
                        +
                      </span>
                    </summary>
                    <p className="text-sm text-slate-700 leading-relaxed mt-3 max-w-2xl">
                      {faq.answer}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* 7. Bottom Photo Credit & Logo Trademark Notice */}
        <footer className="pt-6 border-t border-stone-200 text-xs text-slate-500 space-y-2">
          {routePhoto && (
            <p>
              <span className="font-semibold text-[#0C1E2E]">Photo credit: </span>
              <a
                href={routePhoto.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0D6E6E] underline decoration-stone-300"
              >
                {routePhoto.title}
              </a>{" "}
              by {routePhoto.author} (
              <a
                href={routePhoto.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#0D6E6E] underline decoration-stone-300"
              >
                {routePhoto.license}
              </a>
              ).
            </p>
          )}
          <p>
            Company logos displayed for identification belong to their respective owners and do not
            imply endorsement or partnership. Nobody pays to be listed or ranked on Trekking
            Companies Nepal.{" "}
            <Link href="/editorial/privacy-terms/" className="text-[#0D6E6E] hover:underline">
              Logo &amp; data notice
            </Link>
          </p>
        </footer>
      </div>
    </div>
  );
}

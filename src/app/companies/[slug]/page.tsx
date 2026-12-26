import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Compass,
  ExternalLink,
  MapPin,
  Users,
} from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { CompareToggleButton } from "@/components/CompareToggleButton";
import { CompanyReviewsSection } from "@/components/CompanyReviewsSection";
import { EpistemicBadge } from "@/components/EpistemicBadge";
import { PackageCostCard } from "@/components/PackageCostCard";
import {
  buildProfilePackages,
  formatAuditDate,
  formatCountryName,
  formatFemaleGuideSummary,
  formatLodgeTier,
  formatOperatorRole,
  formatPricingTransparency,
  getEbcMarketContext,
  getPeerComparisons,
} from "@/lib/data/companyProfile";
import {
  computeReviewSummary,
  getApprovedReviewsForCompany,
  getCompanyBySlugLive,
} from "@/lib/data/liveData";
import { loadDataset } from "@/lib/data/repository";
import { BEST_HUBS } from "@/lib/data/hubs";
import { buildCompanyProfileGraph } from "@/lib/schema/jsonLd";
import { formatUsd } from "@/lib/utils";

export const dynamicParams = true;
export const revalidate = 60;

export function generateStaticParams() {
  return loadDataset().companies.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const result = await getCompanyBySlugLive(slug);
  if (!result) return { title: "Company Not Found" };
  const { company } = result;
  return {
    title: `${company.brandName} — Registrations, True Trek Costs & Policies`,
    description: company.editorialSummary,
    alternates: { canonical: `/companies/${company.slug}/` },
    robots: company.indexable ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function CompanyProfilePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const live = await getCompanyBySlugLive(slug);
  if (!live) notFound();
  const { company, dataset } = live;

  const approvedReviews = await getApprovedReviewsForCompany(company.slug);
  const reviewSummary = computeReviewSummary(approvedReviews);

  const profilePackages = buildProfilePackages(company);
  const ebcMarket = getEbcMarketContext(company, dataset);
  const { editorialMatchups, peers } = getPeerComparisons(company, dataset);
  const qualifyingHubs = BEST_HUBS.filter((hub) => hub.filter(company));
  const jsonLd = buildCompanyProfileGraph(
    company,
    company.verifiedCredentialLabels,
    reviewSummary.count >= 3
      ? { ratingValue: reviewSummary.avgRating, reviewCount: reviewSummary.count }
      : null
  );

  const auditDateLabel = formatAuditDate(company.lastFullAuditAt);
  const countryLabel = formatCountryName(company.hqCountry);
  const verifiedLabels = company.verifiedCredentialLabels.slice(0, 3);
  const sourceCount = new Set([
    ...company.credentials.map((c) => c.sourceId),
    ...company.claims.map((c) => c.sourceId),
  ]).size;

  const groupSizeLabel =
    company.groupSizeMin && company.groupSizeMax
      ? `${company.groupSizeMin}–${company.groupSizeMax} trekkers`
      : "Custom";

  const tripFormatsLabel = [
    company.privateAvailable ? "Private" : null,
    company.smallGroupAvailable ? "Small group" : null,
  ]
    .filter(Boolean)
    .join(" · ") || "On request";

  const verifiedCount = company.credentials.filter((c) => c.epistemicState === "verified").length;
  const belowThreshold = company.completenessPct < 70;

  const markerAlignClass =
    ebcMarket && ebcMarket.markerPct < 16
      ? "left-0"
      : ebcMarket && ebcMarket.markerPct > 84
        ? "right-0"
        : "-translate-x-1/2";

  return (
    <div className="bg-[#FAF8F5]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Dark Navy Operator Hero Band */}
      <header
        className="text-white"
        style={{
          background: "linear-gradient(135deg, #0C1E2E 0%, #132C42 100%)",
        }}
      >
        <div className="tcn-container py-8 sm:py-10 space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap gap-1.5">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/companies/" className="hover:text-white hover:underline">
              Companies
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-medium">{company.brandName}</span>
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start gap-5 min-w-0">
              <CompanyLogo slug={company.slug} name={company.brandName} size={72} onDark />

              <div className="space-y-3 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-slate-100 border border-white/20 whitespace-nowrap">
                    {formatOperatorRole(company.operatorRole)}
                  </span>
                  {company.womenLed && (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-500/20 text-teal-200 border border-teal-400/40 whitespace-nowrap">
                      Women-led
                    </span>
                  )}
                  {verifiedLabels.length > 0 ? (
                    verifiedLabels.map((label) => (
                      <span
                        key={label}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-200 border border-emerald-400/40 whitespace-nowrap"
                      >
                        {label} verified
                      </span>
                    ))
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-white/10 text-slate-200 border border-white/15 whitespace-nowrap">
                      Registrations self-reported
                    </span>
                  )}
                </div>

                <div>
                  <h1 className="font-heading font-bold text-3xl sm:text-4xl text-white tracking-tight leading-tight">
                    {company.brandName}
                  </h1>
                  {(company.legalName || company.aliasNames.length > 0) && (
                    <p className="text-sm text-slate-300 mt-1 leading-relaxed">
                      {company.legalName && (
                        <>
                          Legal entity:{" "}
                          <span className="text-slate-100 font-medium">{company.legalName}</span>
                        </>
                      )}
                      {company.legalName && company.aliasNames.length > 0 && " · "}
                      {company.aliasNames.length > 0 &&
                        `Also known as: ${company.aliasNames.join(", ")}`}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    <span>
                      {company.hqCity}, {countryLabel}
                    </span>
                    <EpistemicBadge
                      state={company.officeVerifiedStatus}
                      labelOverride={
                        company.officeVerifiedStatus === "verified" ? "Office verified" : undefined
                      }
                      sourceTitle="Registered office / public address check"
                      verifiedAt={company.lastFullAuditAt}
                    />
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    {company.foundedYear
                      ? `Founded ${company.foundedYear}`
                      : "Founding year not documented"}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Users className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    {groupSizeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 tabular-nums">
                    <Compass className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    {company.routeSlugs.length} main routes
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <CompareToggleButton
                slug={company.slug}
                brandName={company.brandName}
                operatorRole={company.operatorRole}
                variant="dark"
              />
              <a
                href={company.websiteUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/25 hover:bg-white/10 text-white text-sm font-semibold transition-colors whitespace-nowrap min-h-[42px]"
              >
                Official website
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Sticky Horizontal Jump Nav */}
      <nav
        aria-label="Profile sections"
        className="sticky top-[68px] z-20 bg-white/95 backdrop-blur border-b border-stone-200"
      >
        <div className="tcn-container flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden py-2.5 text-sm whitespace-nowrap">
            <a
              href="#overview"
              className="px-3 py-1.5 rounded-lg text-slate-700 hover:text-[#0C1E2E] hover:bg-stone-100 font-medium transition-colors"
            >
              Overview
            </a>
            <a
              href="#costs"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-700 hover:text-[#0C1E2E] hover:bg-stone-100 font-medium transition-colors"
            >
              <span>Costs &amp; inclusions</span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-stone-100 text-slate-600 tabular-nums">
                {profilePackages.length > 0 ? profilePackages.length : "Quote-only"}
              </span>
            </a>
            <a
              href="#registrations"
              className="px-3 py-1.5 rounded-lg text-slate-700 hover:text-[#0C1E2E] hover:bg-stone-100 font-medium transition-colors"
            >
              Registrations
            </a>
            <a
              href="#policies"
              className="px-3 py-1.5 rounded-lg text-slate-700 hover:text-[#0C1E2E] hover:bg-stone-100 font-medium transition-colors"
            >
              Safety &amp; policies
            </a>
            <a
              href="#peers"
              className="px-3 py-1.5 rounded-lg text-slate-700 hover:text-[#0C1E2E] hover:bg-stone-100 font-medium transition-colors"
            >
              Compare peers
            </a>
            <a
              href="#reviews"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-700 hover:text-[#0C1E2E] hover:bg-stone-100 font-medium transition-colors"
            >
              <span>Reviews</span>
              {reviewSummary.count > 0 && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 tabular-nums">
                  {reviewSummary.count}
                </span>
              )}
            </a>
          </div>

          <div className="hidden lg:flex items-center gap-3 text-xs text-slate-500 shrink-0 whitespace-nowrap">
            <span>Checked {auditDateLabel}</span>
            <Link
              href={`/editorial/corrections/?company=${encodeURIComponent(company.brandName)}`}
              className="text-[#0D6E6E] font-medium hover:underline"
            >
              Suggest a correction
            </Link>
          </div>
        </div>
      </nav>

      {/* 3. Main 2-Column Layout */}
      <div className="tcn-container py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left main column */}
        <div className="lg:col-span-8 space-y-12 min-w-0">
          {/* Overview */}
          <section id="overview" className="scroll-mt-32 space-y-5">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
              <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">Overview</h2>
              <p className="text-[15px] text-slate-700 leading-relaxed">
                {company.editorialSummary}
              </p>
              {company.disclosedGroundPartner && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-950">
                  <strong>Disclosed local partner in Nepal: </strong>
                  {company.disclosedGroundPartner}
                </div>
              )}
              <div className="pt-2 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-500 mr-1">Routes covered:</span>
                {company.routeSlugs.map((routeSlug) => {
                  const route = dataset.routeMap[routeSlug];
                  return (
                    <Link
                      key={routeSlug}
                      href={`/best/${routeSlug}/`}
                      className="text-xs font-medium px-3 py-1 rounded-full bg-[#FAF8F5] border border-stone-200 text-[#0C1E2E] hover:border-[#0D6E6E] hover:text-[#0D6E6E] transition-colors"
                    >
                      {route?.shortName ?? route?.name ?? routeSlug}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-50/60 border border-emerald-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#065F46]">
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  Good fit if you want
                </div>
                <ul className="space-y-2 text-sm text-slate-800 leading-relaxed">
                  {[...company.bestSuitedFor, ...company.strengths].map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-[#059669] font-bold shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-stone-50 border border-stone-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center gap-2 font-heading font-bold text-sm text-[#0C1E2E]">
                  <AlertCircle className="w-4 h-4 shrink-0 text-slate-500" aria-hidden="true" />
                  Things to check first
                </div>
                <ul className="space-y-2 text-sm text-slate-700 leading-relaxed">
                  {[...company.notIdealFor, ...company.limitations].map((item, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="text-slate-400 font-bold shrink-0">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Costs & inclusions */}
          <section id="costs" className="scroll-mt-32 space-y-5">
            <div className="space-y-1.5">
              <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
                What a trek really costs
              </h2>
              <p className="text-[15px] text-slate-700 leading-relaxed">
                Advertised quotes often leave out meals, transfers, permits or tips. We add the same
                published allowances for anything missing so every package sits on the same footing.
              </p>
            </div>

            {ebcMarket && (
              <div className="bg-white rounded-2xl border border-stone-200 p-5 sm:p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <h3 className="font-heading font-bold text-base text-[#0C1E2E]">
                      Where {company.brandName} sits on Everest Base Camp
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Compared across {ebcMarket.sampleSize} priced Everest Base Camp packages
                      (estimated all-in USD).
                    </p>
                  </div>
                  <span className="font-heading font-bold text-lg text-[#0D6E6E] tabular-nums">
                    ~{formatUsd(ebcMarket.companyAllInUsd)}
                  </span>
                </div>

                {/* Position scale */}
                <div className="pt-8 pb-2 relative">
                  <div
                    className={`absolute top-0 ${ebcMarket.markerPct >= 16 && ebcMarket.markerPct <= 84 ? markerAlignClass : ""}`}
                    style={
                      ebcMarket.markerPct < 16
                        ? { left: "0%" }
                        : ebcMarket.markerPct > 84
                          ? { right: "0%" }
                          : { left: `${ebcMarket.markerPct}%` }
                    }
                  >
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0D6E6E] text-white text-xs font-semibold tabular-nums whitespace-nowrap shadow-sm">
                      This company: {formatUsd(ebcMarket.companyAllInUsd)}
                    </span>
                  </div>

                  <div className="relative h-3 rounded-full bg-stone-200">
                    {/* Nepal average tick */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-1 -bottom-1 w-0.5 bg-[#0C1E2E]/70 rounded-full"
                      style={{ left: `${ebcMarket.avgLocalPct}%` }}
                    />
                    {/* International average tick */}
                    <div
                      aria-hidden="true"
                      className="absolute -top-1 -bottom-1 w-0.5 bg-[#C85A32]/85 rounded-full"
                      style={{ left: `${ebcMarket.avgIntlPct}%` }}
                    />
                    {/* Company dot */}
                    <div
                      aria-hidden="true"
                      className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-[#0D6E6E] border-2 border-white shadow"
                      style={{ left: `${ebcMarket.markerPct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-500 mt-2 tabular-nums">
                    <span>Cheapest: {formatUsd(ebcMarket.minUsd)}</span>
                    <span>Highest: {formatUsd(ebcMarket.maxUsd)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-3 border-t border-stone-100 text-xs text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0D6E6E]" />
                    {company.brandName} ({formatUsd(ebcMarket.companyAllInUsd)})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1 h-3 rounded-full bg-[#0C1E2E]/70" />
                    Nepal avg ({formatUsd(ebcMarket.avgLocalUsd)})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1 h-3 rounded-full bg-[#C85A32]/85" />
                    International avg ({formatUsd(ebcMarket.avgIntlUsd)})
                  </span>
                </div>
              </div>
            )}

            {profilePackages.length > 0 ? (
              <div className="space-y-5">
                {profilePackages.map((pkg) => (
                  <PackageCostCard key={pkg.id} pkg={pkg} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-stone-200 p-6 sm:p-8 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-slate-700 border border-stone-200">
                  Prices on request
                </span>
                <h3 className="font-heading font-bold text-xl text-[#0C1E2E]">
                  No fixed online price published
                </h3>
                <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed max-w-2xl">
                  {company.brandName} quotes custom itineraries rather than listing a flat package
                  price online. Once you receive a written quote, paste it into our calculator to
                  check what&rsquo;s missing and compare it fairly with fixed-price operators.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href="/tools/cost-calculator/"
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#0D6E6E] hover:bg-[#0a5a5a] text-white text-sm font-semibold transition-colors min-h-[42px]"
                  >
                    Estimate a quote from {company.brandName} →
                  </Link>
                  <Link
                    href="/research/everest-base-camp-price-index/"
                    className="text-sm font-semibold text-[#0D6E6E] hover:underline"
                  >
                    How EBC prices compare →
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Registrations & memberships */}
          <section id="registrations" className="scroll-mt-32 space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
                Official registrations &amp; memberships
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Industry memberships such as TAAN are not government trekking licences. Tap any
                badge to see the public source and check date.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[560px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs text-slate-500">
                      <th scope="col" className="py-3 px-4 font-medium">
                        Register
                      </th>
                      <th scope="col" className="py-3 px-4 font-medium">
                        Status
                      </th>
                      <th scope="col" className="py-3 px-4 font-medium">
                        Reference &amp; notes
                      </th>
                      <th scope="col" className="py-3 px-4 font-medium whitespace-nowrap">
                        Checked
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {company.credentials.map((cred) => {
                      const auth = dataset.authorityMap[cred.authorityId];
                      const src = dataset.sourceMap[cred.sourceId];
                      return (
                        <tr key={cred.authorityId} className="hover:bg-[#FAF8F5]/50">
                          <td className="py-3.5 px-4 font-medium text-[#0C1E2E] align-top">
                            {auth?.name ?? cred.authorityId}
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            <EpistemicBadge
                              state={cred.epistemicState}
                              sourceTitle={src?.title}
                              sourceType={src?.sourceType}
                              verifiedAt={cred.verifiedAt}
                              notes={cred.notes}
                            />
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600 align-top leading-relaxed">
                            {cred.regNumber && (
                              <span className="font-medium text-[#0C1E2E] block tabular-nums">
                                {cred.regNumber}
                              </span>
                            )}
                            {cred.notes ? (
                              <span>{cred.notes}</span>
                            ) : !cred.regNumber ? (
                              <span>—</span>
                            ) : null}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-500 align-top whitespace-nowrap tabular-nums">
                            {formatAuditDate(cred.verifiedAt)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Safety, guide & welfare policies */}
          <section id="policies" className="scroll-mt-32 space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
                Safety, guide &amp; welfare policies
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                &ldquo;Not documented&rdquo; means we could not find the policy on a public page
                when we checked — it does not mean the company is unsafe.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(12,30,46,0.06)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse min-w-[540px]">
                  <thead>
                    <tr className="bg-[#FAF8F5] border-b border-stone-200 text-left text-xs text-slate-500">
                      <th scope="col" className="py-3 px-4 font-medium w-56">
                        Policy
                      </th>
                      <th scope="col" className="py-3 px-4 font-medium">
                        What&rsquo;s published
                      </th>
                      <th scope="col" className="py-3 px-4 font-medium whitespace-nowrap">
                        Source status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {company.claims.map((claim) => {
                      const src = dataset.sourceMap[claim.sourceId];
                      return (
                        <tr key={claim.attributeKey} className="hover:bg-[#FAF8F5]/50">
                          <th
                            scope="row"
                            className="py-3.5 px-4 text-left font-medium text-[#0C1E2E] align-top"
                          >
                            {claim.label}
                          </th>
                          <td className="py-3.5 px-4 text-slate-700 align-top leading-relaxed">
                            {claim.valueText}
                          </td>
                          <td className="py-3.5 px-4 align-top">
                            <EpistemicBadge
                              state={claim.epistemicState}
                              sourceTitle={src?.title}
                              sourceType={src?.sourceType}
                              verifiedAt={claim.verifiedAt}
                            />
                          </td>
                        </tr>
                      );
                    })}
                    <tr className="hover:bg-[#FAF8F5]/50">
                      <th
                        scope="row"
                        className="py-3.5 px-4 text-left font-medium text-[#0C1E2E] align-top"
                      >
                        Female guide availability
                      </th>
                      <td className="py-3.5 px-4 text-slate-700 align-top leading-relaxed">
                        {formatFemaleGuideSummary(company)}
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <EpistemicBadge
                          state={company.femaleGuideStatus}
                          verifiedAt={company.lastFullAuditAt}
                        />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Compare peers */}
          <section id="peers" className="scroll-mt-32 space-y-5">
            <h2 className="font-heading font-bold text-2xl text-[#0C1E2E]">
              Compare {company.brandName} with similar companies
            </h2>

            {editorialMatchups.length > 0 && (
              <div className="space-y-3">
                {editorialMatchups.map((matchup) => (
                  <Link
                    key={matchup.matchupSlug}
                    href={`/compare/${matchup.matchupSlug}/`}
                    className="block bg-white rounded-2xl border border-stone-200 p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] hover:shadow-[0_6px_18px_rgba(12,30,46,0.08)] hover:border-[#0D6E6E]/40 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-teal-50 text-[#0D6E6E] border border-teal-100">
                            In-depth comparison
                          </span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <CompanyLogo slug={company.slug} name={company.brandName} size={32} />
                          <span className="text-xs font-semibold text-slate-400">vs</span>
                          <CompanyLogo
                            slug={matchup.otherCompany.slug}
                            name={matchup.otherCompany.brandName}
                            size={32}
                          />
                          <h3 className="font-heading font-bold text-base sm:text-lg text-[#0C1E2E]">
                            {matchup.title}
                          </h3>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">{matchup.subtitle}</p>
                      </div>
                      <span className="text-sm font-semibold text-[#0D6E6E] whitespace-nowrap shrink-0">
                        Read comparison →
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {peers.map((peer) => {
                const peerEbcUsd = peer.primaryEbcPackage?.normalization.normalizedAllInUsd ?? null;
                return (
                  <div
                    key={peer.slug}
                    className="bg-white rounded-2xl border border-stone-200 p-5 shadow-[0_1px_2px_rgba(12,30,46,0.06)] flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start gap-3">
                        <CompanyLogo slug={peer.slug} name={peer.brandName} size={40} />
                        <div className="min-w-0">
                          <h3 className="font-heading font-bold text-sm text-[#0C1E2E] leading-snug">
                            <Link
                              href={`/companies/${peer.slug}/`}
                              className="hover:text-[#0D6E6E] hover:underline"
                            >
                              {peer.brandName}
                            </Link>
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">{peer.hqCity}</p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {peerEbcUsd !== null
                          ? `Everest Base Camp: ~${formatUsd(peerEbcUsd)} all-in`
                          : "Prices on request"}
                      </p>
                    </div>
                    <Link
                      href={`/compare/?ids=${company.slug},${peer.slug}`}
                      className="text-xs font-semibold text-[#0D6E6E] hover:underline pt-3 border-t border-stone-100"
                    >
                      Compare side by side →
                    </Link>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Human-moderated traveler reviews */}
          <CompanyReviewsSection
            id="reviews"
            reviews={approvedReviews}
            summary={reviewSummary}
            companySlug={company.slug}
            companyName={company.brandName}
          />
        </div>

        {/* Right sticky sidebar */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-[132px] self-start">
          {/* Quick facts card */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
            <h2 className="font-heading font-bold text-base text-[#0C1E2E]">Quick facts</h2>
            <dl className="divide-y divide-stone-100 text-sm">
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Operator type</dt>
                <dd className="text-right font-medium text-[#0C1E2E]">
                  {formatOperatorRole(company.operatorRole)}
                </dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Headquarters</dt>
                <dd className="text-right font-medium text-[#0C1E2E]">
                  {company.hqCity}, {countryLabel}
                </dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Founded</dt>
                <dd className="text-right font-medium text-[#0C1E2E] tabular-nums">
                  {company.foundedYear ?? "Not documented"}
                </dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Group size</dt>
                <dd className="text-right font-medium text-[#0C1E2E] tabular-nums">
                  {groupSizeLabel}
                </dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Trip formats</dt>
                <dd className="text-right font-medium text-[#0C1E2E]">{tripFormatsLabel}</dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Accommodation</dt>
                <dd className="text-right font-medium text-[#0C1E2E]">
                  {formatLodgeTier(company.lodgeTier)}
                </dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Pricing style</dt>
                <dd className="text-right font-medium text-[#0C1E2E]">
                  {formatPricingTransparency(company.pricingTransparency)}
                </dd>
              </div>
              <div className="py-2.5 flex items-start justify-between gap-3">
                <dt className="text-slate-500">Public records verified</dt>
                <dd className="text-right font-medium text-[#0C1E2E] tabular-nums">
                  {verifiedCount} of {company.credentials.length}
                </dd>
              </div>
            </dl>
          </div>

          {/* Public record completeness & right of reply */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
            <div className="space-y-1">
              <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
                Public record completeness
              </h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {sourceCount} public sources checked · {auditDateLabel}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600">Facts found online</span>
                <span className="font-semibold text-[#0C1E2E] tabular-nums">
                  {company.completenessPct}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${company.completenessPct}%`,
                    backgroundColor: belowThreshold ? "#64748B" : "#0D6E6E",
                  }}
                />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                This tracks how much information is published online — it is not a quality score or
                star rating. Numerical scoring is planned for a later phase.
              </p>
            </div>

            <div className="pt-3 border-t border-stone-100 space-y-2.5">
              <p className="text-xs text-slate-600 leading-relaxed">
                Represent <strong className="text-[#0C1E2E]">{company.brandName}</strong> or spot
                something outdated? Send a public source link and we&rsquo;ll review it within 5–7
                business days.
              </p>
              <Link
                href={`/write-review/?company=${encodeURIComponent(company.slug)}`}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-[#0C1E2E] hover:bg-[#16344d] text-white text-xs font-semibold transition-colors min-h-[40px]"
              >
                Write a review →
              </Link>
              <Link
                href={`/editorial/corrections/?company=${encodeURIComponent(company.brandName)}`}
                className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[#0D6E6E] text-[#0D6E6E] hover:bg-teal-50 text-xs font-semibold transition-colors min-h-[40px]"
              >
                Suggest a correction →
              </Link>
            </div>
          </div>

          {/* Qualifying lists & external links */}
          {(qualifyingHubs.length > 0 || company.externalLinks.length > 0) && (
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(12,30,46,0.06)] space-y-4">
              {qualifyingHubs.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="font-heading font-bold text-base text-[#0C1E2E]">
                    Also listed under
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {qualifyingHubs.map((hub) => (
                      <Link
                        key={hub.slug}
                        href={`/best/${hub.slug}/`}
                        className="text-xs font-medium px-3 py-1 rounded-full bg-[#FAF8F5] border border-stone-200 text-[#0C1E2E] hover:border-[#0D6E6E] hover:text-[#0D6E6E] transition-colors"
                      >
                        {hub.shortTitle}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {company.externalLinks.length > 0 && (
                <div
                  className={
                    qualifyingHubs.length > 0 ? "pt-4 border-t border-stone-100 space-y-2" : "space-y-2"
                  }
                >
                  <h2 className="font-heading font-semibold text-sm text-[#0C1E2E]">
                    External links
                  </h2>
                  <ul className="space-y-1.5">
                    {company.externalLinks.map((ext) => (
                      <li key={ext.url}>
                        <a
                          href={ext.url}
                          target="_blank"
                          rel="noopener noreferrer nofollow"
                          className="inline-flex items-center gap-1.5 text-sm text-[#0D6E6E] hover:underline"
                        >
                          <span>{ext.label}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* 4. Bottom logo trademark & independence notice */}
      <div className="tcn-container pt-6 pb-12 border-t border-stone-200 text-xs text-slate-500">
        Company logos displayed for identification belong to their respective owners and do not
        imply endorsement or partnership. Nobody pays to be listed or ranked on Trekking Companies
        Nepal.{" "}
        <Link href="/editorial/privacy-terms/" className="text-[#0D6E6E] hover:underline">
          Logo &amp; data notice
        </Link>
      </div>
    </div>
  );
}

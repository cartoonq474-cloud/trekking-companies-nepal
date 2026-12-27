import Image from "next/image";
import Link from "next/link";
import { Calculator, ClipboardCheck, ShieldCheck } from "lucide-react";
import { GlobalSearch } from "@/components/GlobalSearch";
import { CompanyLogo } from "@/components/CompanyLogo";
import { CompareToggleButton } from "@/components/CompareToggleButton";
import { loadDataset } from "@/lib/data/repository";
import { buildGlobalSearchItems } from "@/lib/data/mappers";
import {
  getEbcBenchmarks,
  getEbcRows,
  getEbcSummary,
  getKpis,
  getRouteRows,
  getStartingPoints,
  type EbcSummary,
} from "@/lib/data/homepage";
import { ALL_CREDITED_PHOTOS, HERO_PHOTO, ROUTE_PHOTOS } from "@/lib/data/photos";
import { buildBestHubGraph } from "@/lib/schema/jsonLd";
import { formatUsd } from "@/lib/utils";

function buildHomeFaqs(summary: EbcSummary) {
  return [
    {
      question: "Is it cheaper to book with a local Nepal company?",
      answer: `Usually, yes. In our Everest Base Camp sample, Nepal-based companies averaged about ${formatUsd(summary.localAvgAllInUsd)} all-in against about ${formatUsd(summary.intlAvgAllInUsd)} for international brands. International companies add things like home-country booking protection, which some travellers value.`,
    },
    {
      question: "Why do you show two prices?",
      answer:
        "Advertised prices leave out different things. One company includes meals and the Ramechhap transfer, another doesn't. We add a fixed, published allowance for anything missing so you can compare like with like.",
    },
    {
      question: "How do I check a company is licensed?",
      answer:
        "Search its name on the Office of the Company Registrar, the TAAN member list and, for peak climbing, the Nepal Mountaineering Association. Our registration checker does this for the companies we cover.",
    },
    {
      question: 'Does "not documented" mean a company is unsafe?',
      answer:
        "No. It only means we couldn't find that policy published anywhere public when we checked.",
    },
    {
      question: "Can I trek Manaslu on my own?",
      answer:
        "Since March 2026 you can apply for the restricted-area permit as a solo trekker. You still have to go with a licensed guide arranged through a registered agency.",
    },
  ];
}

const TOOL_CARDS = [
  {
    title: "Registration checker",
    desc: "Look up TAAN, NMA and ATOL details for every company we cover before sending money.",
    href: "/verify/",
    cta: "Check a company →",
    icon: "shield" as const,
  },
  {
    title: "Trek cost calculator",
    desc: "Enter any operator's quote and tick what's included to see the likely final spend.",
    href: "/tools/cost-calculator/",
    cta: "Estimate a quote →",
    icon: "calculator" as const,
  },
  {
    title: "Booking checklist",
    desc: "A practical list of questions to copy into an email or WhatsApp before paying a deposit.",
    href: "/tools/booking-checklist/",
    cta: "Open checklist →",
    icon: "checklist" as const,
  },
];

const GUIDE_LINKS = [
  {
    title: "Lukla flight delays and the Ramechhap drive",
    desc: "Who pays when peak-season flights move or get cancelled.",
    href: "/guides/lukla-flight-delay-ramechhap-policy/",
  },
  {
    title: "Helicopter rescue scams",
    desc: "How inflated evacuation claims work and how to protect yourself.",
    href: "/guides/helicopter-rescue-scam-protection/",
  },
  {
    title: "Guide and permit rules",
    desc: "Including the 2026 rule change for solo Manaslu trekkers.",
    href: "/guides/mandatory-guide-solo-manaslu-rules/",
  },
  {
    title: "How to choose a trekking company",
    desc: "Five public checks worth making before you book.",
    href: "/guides/how-to-choose-trekking-company/",
  },
];

const MORE_BROWSE = [
  { label: "Local companies", href: "/best/local-operators/" },
  { label: "Budget", href: "/best/budget/" },
  { label: "Luxury", href: "/best/luxury/" },
  { label: "Beginners", href: "/best/beginners/" },
  { label: "Solo", href: "/best/solo-travelers/" },
  { label: "Women travellers", href: "/best/women-travelers/" },
  { label: "Kathmandu", href: "/best/kathmandu/" },
  { label: "Pokhara", href: "/best/pokhara/" },
];

const CHECK_STEPS = [
  {
    num: "1",
    title: "Read public sites",
    body: "We gather published package prices, inclusions, guide ratios and cancellation terms straight from each operator's website.",
  },
  {
    num: "2",
    title: "Check official registers",
    body: "We look for each company on public lists including TAAN, NMA, Nepal's tourism authorities and UK ATOL records.",
  },
  {
    num: "3",
    title: "Add missing costs",
    body: "Where a quote leaves out meals, permits, transfers or tips, we add the same published allowance to every company.",
  },
  {
    num: "4",
    title: "Mark what's missing",
    body: "If a policy isn't published anywhere public, we label it not documented rather than guessing or penalising the operator.",
  },
];

function ToolIcon({ kind }: { kind: "shield" | "calculator" | "checklist" }) {
  if (kind === "calculator") return <Calculator className="w-5 h-5 text-[#157A42]" aria-hidden="true" />;
  if (kind === "checklist") return <ClipboardCheck className="w-5 h-5 text-[#157A42]" aria-hidden="true" />;
  return <ShieldCheck className="w-5 h-5 text-[#157A42]" aria-hidden="true" />;
}

export default function HomePage() {
  const dataset = loadDataset();
  const searchItems = buildGlobalSearchItems(dataset.companies);
  const kpis = getKpis(dataset);
  const routeRows = getRouteRows(dataset);
  const ebcRows = getEbcRows(dataset);
  const ebcSummary = getEbcSummary(ebcRows);
  const ebcBenchmarks = getEbcBenchmarks(ebcRows);
  const startingPoints = getStartingPoints(dataset);
  const homeFaqs = buildHomeFaqs(ebcSummary);

  const ebcRowBySlug = new Map(ebcRows.map((row) => [row.slug, row]));

  const shownSlugs = new Set<string>([
    ...startingPoints.map((p) => p.company.slug),
    ...ebcRows.map((r) => r.slug),
  ]);
  const companiesShown = dataset.companies.filter((c) => shownSlugs.has(c.slug));

  const jsonLd = buildBestHubGraph(
    "Best Trekking Companies in Nepal",
    "/",
    companiesShown,
    homeFaqs
  );

  const tableScale = Math.max(ebcSummary.maxAllInUsd, 1000);
  const benchmarkScale = Math.max(ebcBenchmarks.avgIntl, 1000);

  const benchmarkBars = [
    {
      label: "Cheapest Nepal",
      value: ebcBenchmarks.lowestLocal,
      colorClass: "bg-[#2FB463]",
      note: "Lowest all-in local EBC package",
    },
    {
      label: "Avg Nepal",
      value: ebcBenchmarks.avgLocal,
      colorClass: "bg-[#121314]",
      note: "Local operator average",
    },
    {
      label: "Avg Intl",
      value: ebcBenchmarks.avgIntl,
      colorClass: "bg-[#E0181B]",
      note: "International brand average",
    },
  ];

  return (
    <div className="bg-[#F7F8F7]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Full-bleed dark-scrimmed Himalayan hero (Kohl Alpine Hybrid pilot) */}
      <section className="relative min-h-[560px] lg:min-h-[620px] flex items-center overflow-hidden bg-[#121314]">
        <Image
          src={HERO_PHOTO.src}
          alt={HERO_PHOTO.alt}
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
              "linear-gradient(180deg, rgba(18,19,20,0.74) 0%, rgba(18,19,20,0.58) 45%, rgba(18,19,20,0.92) 100%)",
          }}
        />

        <div className="relative z-10 tcn-container pt-14 pb-24 lg:pt-16 lg:pb-28">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121314]/65 border border-white/15 backdrop-blur-sm text-xs font-medium text-zinc-100">
              <span className="w-2 h-2 rounded-full bg-[#E0181B]" aria-hidden="true" />
              Independent Nepal Trekking Intelligence
            </span>

            <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-[54px] text-white leading-[1.08] tracking-tight">
              Compare Nepal trekking companies on{" "}
              <span className="underline decoration-[#2FB463] decoration-4 underline-offset-8">
                what you&rsquo;ll really pay
              </span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-100/95 leading-relaxed max-w-2xl">
              We checked {kpis.companies} operators&rsquo; websites and public registers, then added
              typical missing trail costs so you can compare quotes side by side. Nobody pays to be
              listed here.
            </p>

            <div className="max-w-2xl pt-1">
              <GlobalSearch
                items={searchItems}
                placeholder="Company or trek..."
                variant="hero"
                pill
                accentTheme="kohl"
              />
            </div>

            <p className="text-sm text-zinc-200/95 leading-relaxed">
              <span className="text-zinc-300 mr-1.5">Popular:</span>
              <Link href="/best/everest-base-camp/" className="hover:text-[#86EFAC] underline decoration-white/35 underline-offset-4">
                Everest Base Camp
              </Link>
              {" · "}
              <Link href="/best/annapurna-base-camp/" className="hover:text-[#86EFAC] underline decoration-white/35 underline-offset-4">
                Annapurna
              </Link>
              {" · "}
              <Link href="/best/manaslu-circuit/" className="hover:text-[#86EFAC] underline decoration-white/35 underline-offset-4">
                Manaslu
              </Link>
              {" · "}
              <Link href="/best/women-travelers/" className="hover:text-[#86EFAC] underline decoration-white/35 underline-offset-4">
                Women-led companies
              </Link>
              {" · "}
              <Link href="/companies/" className="hover:text-[#86EFAC] underline decoration-white/35 underline-offset-4">
                All {kpis.companies} companies
              </Link>
            </p>
          </div>
        </div>

        <a
          href={HERO_PHOTO.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-block absolute bottom-16 right-4 z-10 text-[11px] text-white/90 hover:text-white bg-[#121314]/70 backdrop-blur-sm px-2.5 py-1 rounded-full underline decoration-white/30"
        >
          Photo: {HERO_PHOTO.author}, {HERO_PHOTO.license}
        </a>
      </section>

      {/* 2. Overlapping 4-column KPI strip */}
      <section aria-label="Platform snapshot" className="tcn-container relative z-20 -mt-14">
        <div className="bg-white rounded-2xl border border-stone-200 shadow-[0_8px_24px_rgba(18,19,20,0.08)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-stone-200 overflow-hidden">
          <div className="p-5 sm:p-6">
            <div className="font-heading font-bold text-3xl text-[#121314] tabular-nums">
              {kpis.companies}
            </div>
            <div className="text-sm text-zinc-600 mt-0.5">Companies checked</div>
          </div>
          <div className="p-5 sm:p-6 border-l border-stone-200 lg:border-l-0">
            <div className="font-heading font-bold text-3xl text-[#121314] tabular-nums">
              {kpis.pricedPackages}
            </div>
            <div className="text-sm text-zinc-600 mt-0.5">Priced treks compared</div>
          </div>
          <div className="p-5 sm:p-6">
            <div className="font-heading font-bold text-3xl text-[#121314] tabular-nums">
              {kpis.registers}
            </div>
            <div className="text-sm text-zinc-600 mt-0.5">Official registers checked</div>
          </div>
          <div className="p-5 sm:p-6 border-l border-stone-200 lg:border-l-0">
            <div className="font-heading font-bold text-3xl text-[#157A42] tabular-nums">0</div>
            <div className="text-sm text-zinc-600 mt-0.5">Paid placements</div>
          </div>
        </div>
        <p className="text-xs text-zinc-500 mt-3 text-center sm:text-right">
          Last checked 26 December 2026 from public sources ·{" "}
          <Link href="/methodology/" className="text-[#157A42] hover:underline">
            How we check
          </Link>
        </p>
      </section>

      {/* 3. Bento photo route grid */}
      <section className="tcn-container pt-14 sm:pt-20 pb-14 sm:pb-16 space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
            Pick your trek
          </h2>
          <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed">
            Starting prices reflect the lowest all-in estimate we calculated on each route once
            meals, permits, transfers and tips are included.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2 gap-4 lg:h-[520px]">
          {routeRows.map((row, idx) => {
            const photo = ROUTE_PHOTOS[row.slug];
            const isHeroTile = idx === 0;
            const daysText =
              row.minDays !== null && row.maxDays !== null
                ? row.minDays === row.maxDays
                  ? `${row.minDays} days`
                  : `${row.minDays}–${row.maxDays} days`
                : "Varies";

            return (
              <Link
                key={row.slug}
                href={`/best/${row.slug}/`}
                className={
                  isHeroTile
                    ? "relative rounded-2xl overflow-hidden group min-h-[300px] sm:col-span-2 lg:col-span-2 lg:row-span-2 lg:min-h-0 border border-stone-200 shadow-[0_1px_2px_rgba(18,19,20,0.06)] bg-[#121314]"
                    : "relative rounded-2xl overflow-hidden group min-h-[220px] lg:min-h-0 border border-stone-200 shadow-[0_1px_2px_rgba(18,19,20,0.06)] bg-[#121314]"
                }
              >
                {photo && (
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    unoptimized
                    sizes={isHeroTile ? "(max-width: 1024px) 100vw, 50vw" : "(max-width: 640px) 100vw, 25vw"}
                    className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(0deg, rgba(18,19,20,0.92) 0%, rgba(18,19,20,0.46) 45%, rgba(18,19,20,0.08) 100%)",
                  }}
                />
                <div className="relative z-10 h-full flex flex-col justify-end p-5 sm:p-6">
                  <h3
                    className={
                      isHeroTile
                        ? "font-heading font-bold text-2xl sm:text-3xl text-white"
                        : "font-heading font-bold text-xl text-white"
                    }
                  >
                    {row.name}
                  </h3>
                  <p className="text-sm text-zinc-200 mt-1 tabular-nums">
                    {row.maxAltitude} · {daysText}
                  </p>
                  <p className="text-sm font-medium text-white mt-2 tabular-nums">
                    {row.companyCount} companies
                    {row.lowestAllInUsd !== null ? (
                      <>
                        {" · "}
                        <span className="text-[#86EFAC]">
                          from {formatUsd(row.lowestAllInUsd)}
                        </span>
                      </>
                    ) : null}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>

        <p className="text-sm text-zinc-600 leading-relaxed pt-1">
          <span className="text-zinc-500">More ways to browse: </span>
          {MORE_BROWSE.map((item, idx) => (
            <span key={item.href}>
              {idx > 0 && " · "}
              <Link href={item.href} className="text-[#157A42] hover:underline">
                {item.label}
              </Link>
            </span>
          ))}
        </p>
      </section>

      {/* 4. Six good places to start */}
      <section className="tcn-container py-14 sm:py-16 border-t border-stone-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
              Six good places to start
            </h2>
            <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed">
              These aren&rsquo;t star ratings or paid rankings. Each card matches a common
              traveller need using only published facts and official registers.
            </p>
          </div>
          <Link
            href="/companies/"
            className="text-sm font-semibold text-[#157A42] hover:underline whitespace-nowrap shrink-0"
          >
            See all {kpis.companies} companies →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {startingPoints.map((pick) => {
            const ebc = ebcRowBySlug.get(pick.company.slug);
            const verifiedLabels = pick.company.verifiedCredentialLabels.slice(0, 3);
            const metaLine = [
              pick.company.hqCity,
              pick.company.foundedYear ? `Est. ${pick.company.foundedYear}` : null,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <article
                key={pick.company.slug}
                className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(18,19,20,0.06)] hover:shadow-[0_6px_18px_rgba(18,19,20,0.09)] hover:border-[#157A42]/35 transition-all flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-3.5">
                    <CompanyLogo
                      slug={pick.company.slug}
                      name={pick.company.brandName}
                      size={52}
                    />
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-lg text-[#121314] leading-snug">
                        <Link
                          href={`/companies/${pick.company.slug}/`}
                          className="hover:text-[#157A42] hover:underline"
                        >
                          {pick.company.brandName}
                        </Link>
                      </h3>
                      <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">{metaLine}</p>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-[#157A42] leading-snug">
                    {pick.need}
                  </p>

                  <p className="text-sm text-zinc-700 leading-relaxed">{pick.reason}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {verifiedLabels.length > 0 ? (
                      verifiedLabels.map((label) => (
                        <span
                          key={label}
                          className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#2FB463]/10 text-[#106034] border border-[#2FB463]/35"
                        >
                          {label} verified
                        </span>
                      ))
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-100 text-zinc-600 border border-stone-200">
                        Registrations self-reported
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  {ebc ? (
                    <div className="bg-[#F7F8F7] rounded-xl p-3 border border-stone-200/80 space-y-2">
                      <div className="flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                        <span>Everest Base Camp estimate</span>
                        <span className="font-semibold text-[#121314]">
                          {formatUsd(ebc.allInUsd)}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-stone-200 overflow-hidden flex">
                        <div
                          className="h-full bg-[#121314]"
                          style={{
                            width: `${(ebc.advertisedUsd / Math.max(ebc.allInUsd, 1)) * 100}%`,
                          }}
                        />
                        {ebc.addedUsd > 0 && (
                          <div
                            className="h-full bg-[#E0181B]"
                            style={{
                              width: `${(ebc.addedUsd / Math.max(ebc.allInUsd, 1)) * 100}%`,
                            }}
                          />
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
                        <span>Advertised {formatUsd(ebc.advertisedUsd)}</span>
                        <span className="text-[#C41417] font-medium">+{formatUsd(ebc.addedUsd)} extras</span>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-[#F7F8F7] rounded-xl p-3 border border-stone-200/80 text-xs text-zinc-700 tabular-nums">
                      {pick.priceLine}
                    </div>
                  )}

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-3">
                    <Link
                      href={`/companies/${pick.company.slug}/`}
                      className="text-sm font-semibold text-[#121314] hover:text-[#157A42] hover:underline whitespace-nowrap"
                    >
                      View profile →
                    </Link>
                    <CompareToggleButton
                      slug={pick.company.slug}
                      brandName={pick.company.brandName}
                      operatorRole={pick.company.operatorRole}
                    />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. What Everest Base Camp really costs */}
      <section className="tcn-container py-14 sm:py-16 border-t border-stone-200 space-y-6">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
            What Everest Base Camp really costs
          </h2>
          <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed">
            Across {ebcSummary.count} Everest Base Camp packages, adding what quotes typically leave
            out (trail meals, peak-season Ramechhap drive, hot showers, charging and tips) pushed
            the cost up by about {formatUsd(ebcSummary.avgAddedUsd)} on average — and up to{" "}
            {formatUsd(ebcSummary.maxAddedUsd)}.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 3-bar vertical benchmark chart */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(18,19,20,0.06)] space-y-6">
            <div className="space-y-1">
              <h3 className="font-heading font-bold text-lg text-[#121314]">
                All-in average comparison
              </h3>
              <p className="text-sm text-zinc-600">
                Same allowances applied to every package in the sample.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4">
              {benchmarkBars.map((bar) => {
                const heightPct = Math.max(16, Math.round((bar.value / benchmarkScale) * 100));
                return (
                  <div key={bar.label} className="flex flex-col items-center gap-2">
                    <span className="text-sm font-bold text-[#121314] tabular-nums">
                      {formatUsd(bar.value)}
                    </span>
                    <div className="w-full h-44 bg-[#F7F8F7] rounded-xl border border-stone-200/80 flex items-end p-2">
                      <div
                        className={`w-full rounded-lg ${bar.colorClass}`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-zinc-700 text-center leading-tight">
                      {bar.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-stone-100 space-y-2 text-xs text-zinc-600">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 rounded-sm bg-[#121314]" />
                  Advertised price
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-3 h-2.5 rounded-sm bg-[#E0181B]" />
                  Added missing extras
                </span>
              </div>
              <p>
                <Link href="/methodology/" className="text-[#157A42] hover:underline">
                  How we calculate this →
                </Link>
                {" · "}
                <Link
                  href="/research/everest-base-camp-price-index/"
                  className="text-[#157A42] hover:underline"
                >
                  Full price index →
                </Link>
              </p>
            </div>
          </div>

          {/* Right: full scrollable sticky-header table */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200 shadow-[0_1px_2px_rgba(18,19,20,0.06)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-stone-200 flex items-center justify-between gap-2 bg-[#F7F8F7]/80">
              <h3 className="font-heading font-semibold text-sm text-[#121314]">
                All {ebcRows.length} Everest Base Camp packages
              </h3>
              <span className="text-xs text-zinc-500">Scroll to see all · sorted low to high</span>
            </div>
            <div className="max-h-[460px] overflow-auto">
              <table className="w-full text-sm border-collapse min-w-[540px]">
                <thead className="sticky top-0 z-10 bg-white border-b border-stone-200">
                  <tr className="text-left text-xs text-zinc-500">
                    <th scope="col" className="py-2.5 pl-4 pr-3 font-medium">
                      Company
                    </th>
                    <th scope="col" className="py-2.5 pr-3 font-medium">
                      Type
                    </th>
                    <th scope="col" className="py-2.5 pr-3 font-medium text-right">
                      Advertised
                    </th>
                    <th scope="col" className="py-2.5 pr-3 font-medium text-right">
                      Added
                    </th>
                    <th scope="col" className="py-2.5 pr-4 font-medium text-right">
                      All-in
                    </th>
                    <th scope="col" className="py-2.5 pr-4 font-medium hidden sm:table-cell w-[120px]">
                      <span className="sr-only">Price breakdown bar</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {ebcRows.map((row) => {
                    const basePct = (row.advertisedUsd / tableScale) * 100;
                    const addPct = (row.addedUsd / tableScale) * 100;
                    return (
                      <tr key={row.slug} className="hover:bg-[#F7F8F7] transition-colors">
                        <td className="py-2.5 pl-4 pr-3">
                          <Link
                            href={`/companies/${row.slug}/`}
                            className="inline-flex items-center gap-2.5 font-medium text-[#121314] hover:text-[#157A42] hover:underline"
                          >
                            <CompanyLogo slug={row.slug} name={row.brandName} size={28} />
                            <span className="leading-tight">{row.brandName}</span>
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 text-zinc-600 text-xs whitespace-nowrap">
                          {row.isLocal ? "Nepal" : "International"}
                        </td>
                        <td className="py-2.5 pr-3 text-right text-zinc-600 tabular-nums whitespace-nowrap">
                          {formatUsd(row.advertisedUsd)}
                        </td>
                        <td className="py-2.5 pr-3 text-right text-[#C41417] font-medium tabular-nums whitespace-nowrap">
                          +{formatUsd(row.addedUsd)}
                        </td>
                        <td className="py-2.5 pr-4 text-right font-semibold text-[#121314] tabular-nums whitespace-nowrap">
                          {formatUsd(row.allInUsd)}
                        </td>
                        <td className="py-2.5 pr-4 hidden sm:table-cell align-middle">
                          <div className="w-full h-2 rounded-full bg-stone-200/80 overflow-hidden flex">
                            <div className="h-full bg-[#121314]" style={{ width: `${basePct}%` }} />
                            {addPct > 0 && (
                              <div className="h-full bg-[#E0181B]" style={{ width: `${addPct}%` }} />
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Local company or international brand? */}
      <section className="tcn-container py-14 sm:py-16 border-t border-stone-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
              Local company or international brand?
            </h2>
            <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed max-w-2xl">
              In our Everest sample, Nepal-based companies averaged about{" "}
              {formatUsd(ebcBenchmarks.avgLocal)} all-in, while international brands averaged about{" "}
              {formatUsd(ebcBenchmarks.avgIntl)}.
            </p>
            <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed max-w-2xl">
              The extra mostly pays for a contract in your home country and, for UK bookings, ATOL
              or ABTA financial protection if the company fails. Most overseas brands still hand the
              trek itself to a local partner in Kathmandu, so it&rsquo;s worth asking who runs your
              trip on the ground.
            </p>
            <p className="pt-1">
              <Link
                href="/research/local-vs-international-operators/"
                className="text-sm font-semibold text-[#157A42] hover:underline"
              >
                Read the full comparison →
              </Link>
            </p>
          </div>

          <div className="lg:col-span-5">
            <div className="bg-[#121314] border-t-4 border-t-[#E0181B] text-white rounded-2xl p-8 shadow-[0_8px_24px_rgba(18,19,20,0.16)] space-y-3">
              <div className="text-sm text-zinc-300">Average Everest Base Camp gap</div>
              <div className="font-heading font-bold text-4xl sm:text-5xl tabular-nums text-[#2FB463]">
                {formatUsd(ebcBenchmarks.intlPremium)}
              </div>
              <p className="text-sm text-zinc-200 leading-relaxed">
                more on average with an international brand than booking directly with a Nepal-based
                operator.
              </p>
              <div className="pt-4 mt-2 border-t border-white/15 flex items-center justify-between text-xs text-zinc-300 tabular-nums">
                <span>Nepal avg: {formatUsd(ebcBenchmarks.avgLocal)}</span>
                <span>Intl avg: {formatUsd(ebcBenchmarks.avgIntl)}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Tools and guides */}
      <section className="tcn-container py-14 sm:py-16 border-t border-stone-200 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
            Before you pay a deposit
          </h2>
          <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed">
            Quick tools and practical guides to check a company, spot missing costs and understand
            the rules on Nepal&rsquo;s trails.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TOOL_CARDS.map((tool) => (
            <Link
              key={tool.href}
              href={tool.href}
              className="bg-white rounded-2xl border border-stone-200 p-6 shadow-[0_1px_2px_rgba(18,19,20,0.06)] hover:shadow-[0_6px_18px_rgba(18,19,20,0.09)] hover:border-[#157A42]/50 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <span className="w-10 h-10 rounded-xl bg-[#2FB463]/10 border border-[#2FB463]/30 inline-flex items-center justify-center">
                  <ToolIcon kind={tool.icon} />
                </span>
                <h3 className="font-heading font-bold text-lg text-[#121314]">{tool.title}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{tool.desc}</p>
              </div>
              <span className="text-sm font-semibold text-[#157A42]">{tool.cta}</span>
            </Link>
          ))}
        </div>

        <div className="pt-2">
          <h3 className="font-heading font-semibold text-base text-[#121314] mb-2">
            Practical guides
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 border-t border-stone-200">
            {GUIDE_LINKS.map((item) => (
              <div key={item.href} className="border-b border-stone-200 py-4 space-y-1">
                <Link
                  href={item.href}
                  className="font-medium text-[#121314] hover:text-[#157A42] hover:underline block"
                >
                  {item.title}
                </Link>
                <p className="text-sm text-zinc-600">{item.desc}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-zinc-600 mt-4">
            <Link href="/verify/how-to-verify/" className="text-[#157A42] hover:underline">
              Step-by-step guide: how to check a Nepal trekking agency is licensed →
            </Link>
          </p>
        </div>
      </section>

      {/* 8. How we check a company */}
      <section className="tcn-container py-14 sm:py-16 border-t border-stone-200 space-y-8">
        <div className="max-w-2xl space-y-2">
          <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
            How we check a company
          </h2>
          <p className="text-[15px] sm:text-base text-zinc-700 leading-relaxed">
            Everything on this site comes from public records and published pages. We haven&rsquo;t
            trekked with every operator listed, and we don&rsquo;t take money for placements.
          </p>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-6">
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-5 left-[10%] right-[10%] h-px bg-stone-300"
          />
          {CHECK_STEPS.map((step) => (
            <div key={step.num} className="relative space-y-3">
              <span className="relative z-10 w-10 h-10 rounded-full bg-[#121314] border-2 border-[#121314] text-[#2FB463] font-heading font-bold text-sm inline-flex items-center justify-center">
                {step.num}
              </span>
              <h3 className="font-heading font-bold text-base text-[#121314]">{step.title}</h3>
              <p className="text-sm text-zinc-600 leading-relaxed">{step.body}</p>
            </div>
          ))}
        </div>

        <p className="text-sm text-zinc-600">
          <Link href="/methodology/" className="text-[#157A42] hover:underline">
            Our methodology
          </Link>
          {" · "}
          <Link href="/editorial/independence/" className="text-[#157A42] hover:underline">
            Editorial independence
          </Link>
          {" · "}
          <Link href="/editorial/corrections/" className="text-[#157A42] hover:underline">
            Request a correction
          </Link>
        </p>
      </section>

      {/* 9. Common questions (split layout) */}
      <section className="tcn-container py-14 sm:py-16 border-t border-stone-200">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-4 lg:sticky lg:top-24 self-start space-y-3">
            <h2 className="font-heading font-bold text-2xl sm:text-3xl text-[#121314]">
              Common questions
            </h2>
            <p className="text-sm text-zinc-600 leading-relaxed">
              Short answers to the things trekkers ask most before booking a guide or agency in
              Nepal.
            </p>
            <p className="text-sm">
              <Link href="/editorial/corrections/" className="text-[#157A42] hover:underline">
                Spot something outdated? Tell us →
              </Link>
            </p>
          </div>

          <div className="lg:col-span-8 space-y-3">
            {homeFaqs.map((faq) => (
              <details
                key={faq.question}
                className="bg-white rounded-xl border border-stone-200 px-5 py-4 shadow-[0_1px_2px_rgba(18,19,20,0.04)] group"
              >
                <summary className="font-heading font-semibold text-[15px] text-[#121314] cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{faq.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-[#157A42] text-xl leading-none shrink-0 group-open:rotate-45 transition-transform"
                  >
                    +
                  </span>
                </summary>
                <p className="text-sm text-zinc-700 leading-relaxed mt-3 max-w-2xl">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 10. Credits & notices */}
      <section className="tcn-container pt-8 pb-12 border-t border-stone-200 text-xs text-zinc-600 space-y-3">
        <div>
          <span className="font-semibold text-[#121314]">Photo credits: </span>
          {ALL_CREDITED_PHOTOS.map((photo, idx) => (
            <span key={photo.src}>
              {idx > 0 && " · "}
              <a
                href={photo.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#157A42] underline decoration-stone-300"
              >
                {photo.title}
              </a>{" "}
              by {photo.author} (
              <a
                href={photo.licenseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#157A42] underline decoration-stone-300"
              >
                {photo.license}
              </a>
              )
            </span>
          ))}
          .
        </div>
        <p className="text-zinc-500">
          Company logos displayed for identification belong to their respective owners and do not
          imply endorsement or partnership.{" "}
          <Link href="/editorial/privacy-terms/" className="text-[#157A42] hover:underline">
            Logo &amp; data notice
          </Link>
        </p>
      </section>
    </div>
  );
}

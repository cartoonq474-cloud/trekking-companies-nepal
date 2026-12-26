import type { EnrichedCompany, EnrichedPackage, LoadedDataset } from "./repository";

export const RESEARCH_UPDATED_DATE = "2026-12-26";
export const RESEARCH_UPDATED_LABEL = "26 December 2026";

export type ResearchSlug =
  | "everest-base-camp-price-index"
  | "annapurna-manaslu-langtang-price-index"
  | "nepal-trekking-transparency-report"
  | "local-vs-international-operators"
  | "nepal-trekking-operator-census";

export interface ResearchStudyMeta {
  slug: ResearchSlug;
  category: string;
  breadcrumbLabel: string;
  title: string;
  shortDesc: string;
  metaTitle: string;
  metaDescription: string;
  variableMeasured: string[];
}

export const OPEN_DATASET_FILES = [
  {
    name: "TCN Operators Dataset (CSV, 2027)",
    shortLabel: "Operators CSV",
    description: "All audited operators with HQ, role, founding year, pricing transparency, and registry verification status.",
    contentUrl: "/datasets/tcn-operators-2027.csv",
    encodingFormat: "text/csv",
  },
  {
    name: "TCN Operators Dataset (JSON, 2027)",
    shortLabel: "Operators JSON",
    description: "Machine-readable JSON array of all audited operators for scripts, notebooks, and LLM retrieval.",
    contentUrl: "/datasets/tcn-operators-2027.json",
    encodingFormat: "application/json",
  },
  {
    name: "TCN Normalized Trek Packages (CSV, 2027)",
    shortLabel: "Packages CSV",
    description: "Advertised USD prices, added cost allowances, and estimated all-in totals across 5 canonical Nepal routes.",
    contentUrl: "/datasets/tcn-packages-2027.csv",
    encodingFormat: "text/csv",
  },
  {
    name: "TCN Normalized Trek Packages (JSON, 2027)",
    shortLabel: "Packages JSON",
    description: "Structured JSON of all benchmark trek packages and 2027 standard cost adjustment figures.",
    contentUrl: "/datasets/tcn-packages-2027.json",
    encodingFormat: "application/json",
  },
] as const;

export const RESEARCH_STUDIES: readonly ResearchStudyMeta[] = [
  {
    slug: "everest-base-camp-price-index",
    category: "Pricing index",
    breadcrumbLabel: "EBC Price Index",
    title: "Everest Base Camp True-Cost Price Index (2027)",
    shortDesc:
      "Side-by-side comparison of advertised package prices versus estimated all-in USD costs, showing how Ramechhap transfers, trail meals, drinking water, showers, and tips add up.",
    metaTitle: "Everest Base Camp True-Cost Price Index (2027)",
    metaDescription:
      "Everest Base Camp package price comparison analyzing advertised prices versus estimated all-in USD costs across local Nepal and international operators.",
    variableMeasured: [
      "advertised_price_usd",
      "added_mandatory_allowance_usd",
      "estimated_all_in_usd",
    ],
  },
  {
    slug: "annapurna-manaslu-langtang-price-index",
    category: "Multi-route index",
    breadcrumbLabel: "Annapurna, Manaslu & Langtang",
    title: "Annapurna, Manaslu & Langtang True-Cost Price Index (2027)",
    shortDesc:
      "Normalized package pricing across four major non-Everest routes, exposing where low headline quotes flip into higher total trip costs once missing trail expenses are added.",
    metaTitle: "Annapurna, Manaslu & Langtang Price Index (2027)",
    metaDescription:
      "Compare advertised vs. estimated all-in USD prices across Annapurna Circuit, Annapurna Base Camp, Manaslu Circuit, and Langtang Valley operators.",
    variableMeasured: [
      "route_slug",
      "advertised_price_usd",
      "added_mandatory_allowance_usd",
      "estimated_all_in_usd",
    ],
  },
  {
    slug: "nepal-trekking-transparency-report",
    category: "Verification & transparency",
    breadcrumbLabel: "Transparency Report",
    title: "Nepal Trekking Company Transparency Report (2027)",
    shortDesc:
      "Public-record audit measuring how many operators publish upfront prices, itemized inclusions, official TAAN/registry memberships, female guides, porter ratios, and flight-delay rules.",
    metaTitle: "Nepal Trekking Company Transparency Report (2027)",
    metaDescription:
      "Audit of pricing openness, official TAAN and TAAN Gandaki registry checks, female guide disclosures, and porter policies across Nepal trekking companies.",
    variableMeasured: [
      "published_pricing_pct",
      "itemized_pricing_pct",
      "taan_verified_pct",
      "porter_ratio_disclosed_pct",
    ],
  },
  {
    slug: "local-vs-international-operators",
    category: "Market structure",
    breadcrumbLabel: "Local vs. International",
    title: "Local Nepal Operators vs. International Brands",
    shortDesc:
      "Evidence-backed cost gap and trade-off breakdown covering home-country financial bonding (such as UK ATOL and ABTOT), direct ground accountability, and pricing structure.",
    metaTitle: "Local Nepal Operators vs. International Brands — Cost & Trade-Off Study",
    metaDescription:
      "How direct Nepal trekking companies compare against international ATOL-bonded brands in estimated all-in costs, subcontracting, and consumer protection.",
    variableMeasured: [
      "operator_role",
      "local_avg_all_in_usd",
      "international_avg_all_in_usd",
    ],
  },
  {
    slug: "nepal-trekking-operator-census",
    category: "Industry census",
    breadcrumbLabel: "Operator Census",
    title: "Nepal Trekking Operator Census (2027)",
    shortDesc:
      "Structural snapshot of every audited operator: headquarters geography (Kathmandu, Pokhara, international), founding decades, route coverage, budget tiers, and lodge styles.",
    metaTitle: "Nepal Trekking Operator Census (2027)",
    metaDescription:
      "Census of audited Nepal trekking agencies by headquarters city, operator type, founding decade, route specialization, and pricing tier.",
    variableMeasured: [
      "hq_city",
      "operator_role",
      "founded_decade",
      "route_coverage",
      "budget_tier",
    ],
  },
] as const;

export const NON_EBC_ROUTES = [
  "annapurna-circuit",
  "annapurna-base-camp",
  "manaslu-circuit",
  "langtang-valley",
] as const;

export interface RoutePackageRow {
  company: EnrichedCompany;
  pkg: EnrichedPackage;
}

export interface RoutePriceBucket {
  routeSlug: (typeof NON_EBC_ROUTES)[number];
  routeName: string;
  shortName: string;
  sampleSize: number;
  avgAdvertisedUsd: number;
  avgAllInUsd: number;
  avgGapUsd: number;
  minAllInUsd: number;
  maxAllInUsd: number;
  rows: RoutePackageRow[];
}

export interface PriceInversionExample {
  routeSlug: string;
  routeName: string;
  lowerAdvertisedBrand: string;
  lowerAdvertisedSlug: string;
  lowerAdvertisedUsd: number;
  lowerAdvertisedAllInUsd: number;
  higherAdvertisedBrand: string;
  higherAdvertisedSlug: string;
  higherAdvertisedUsd: number;
  higherAdvertisedAllInUsd: number;
  allInSavingsUsd: number;
}

function avg(nums: number[]): number {
  if (nums.length === 0) return 0;
  return Math.round(nums.reduce((sum, n) => sum + n, 0) / nums.length);
}

function pct(count: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((count / total) * 100);
}

export function computeMultiRoutePriceStats(dataset: LoadedDataset) {
  const buckets: RoutePriceBucket[] = NON_EBC_ROUTES.map((routeSlug) => {
    const route = dataset.routeMap[routeSlug];
    const rows: RoutePackageRow[] = [];
    for (const company of dataset.companies) {
      const pkg = company.packages.find((p) => p.routeSlug === routeSlug);
      if (pkg) {
        rows.push({ company, pkg });
      }
    }
    rows.sort((a, b) => a.pkg.normalization.normalizedAllInUsd - b.pkg.normalization.normalizedAllInUsd);

    const advertisedList = rows.map((r) => r.pkg.advertisedPriceUsd);
    const allInList = rows.map((r) => r.pkg.normalization.normalizedAllInUsd);
    const gapList = rows.map((r) => r.pkg.normalization.gapUsd);

    return {
      routeSlug,
      routeName: route?.name ?? routeSlug,
      shortName: route?.shortName ?? routeSlug,
      sampleSize: rows.length,
      avgAdvertisedUsd: avg(advertisedList),
      avgAllInUsd: avg(allInList),
      avgGapUsd: avg(gapList),
      minAllInUsd: allInList.length > 0 ? Math.min(...allInList) : 0,
      maxAllInUsd: allInList.length > 0 ? Math.max(...allInList) : 0,
      rows,
    };
  });

  const allPackages = buckets.flatMap((b) => b.rows);
  let inversionCount = 0;
  let bestInversion: PriceInversionExample | null = null;

  for (const bucket of buckets) {
    const r = bucket.rows;
    for (let i = 0; i < r.length; i++) {
      for (let j = i + 1; j < r.length; j++) {
        // bucket.rows is sorted ascending by normalizedAllInUsd: r[i] is cheaper all-in than r[j]
        const cheaperAllIn = r[i];
        const costlierAllIn = r[j];
        if (
          cheaperAllIn.pkg.advertisedPriceUsd > costlierAllIn.pkg.advertisedPriceUsd &&
          costlierAllIn.pkg.normalization.normalizedAllInUsd >
            cheaperAllIn.pkg.normalization.normalizedAllInUsd
        ) {
          inversionCount++;
          const diff =
            costlierAllIn.pkg.normalization.normalizedAllInUsd -
            cheaperAllIn.pkg.normalization.normalizedAllInUsd;
          if (!bestInversion || diff > bestInversion.allInSavingsUsd) {
            bestInversion = {
              routeSlug: bucket.routeSlug,
              routeName: bucket.routeName,
              lowerAdvertisedBrand: costlierAllIn.company.brandName,
              lowerAdvertisedSlug: costlierAllIn.company.slug,
              lowerAdvertisedUsd: costlierAllIn.pkg.advertisedPriceUsd,
              lowerAdvertisedAllInUsd: costlierAllIn.pkg.normalization.normalizedAllInUsd,
              higherAdvertisedBrand: cheaperAllIn.company.brandName,
              higherAdvertisedSlug: cheaperAllIn.company.slug,
              higherAdvertisedUsd: cheaperAllIn.pkg.advertisedPriceUsd,
              higherAdvertisedAllInUsd: cheaperAllIn.pkg.normalization.normalizedAllInUsd,
              allInSavingsUsd: diff,
            };
          }
        }
      }
    }
  }

  const widestBucket = [...buckets].sort(
    (a, b) => b.maxAllInUsd - b.minAllInUsd - (a.maxAllInUsd - a.minAllInUsd)
  )[0];

  return {
    buckets,
    routeCount: buckets.length,
    totalPackages: allPackages.length,
    avgAdvertisedUsd: avg(allPackages.map((r) => r.pkg.advertisedPriceUsd)),
    avgAllInUsd: avg(allPackages.map((r) => r.pkg.normalization.normalizedAllInUsd)),
    avgGapUsd: avg(allPackages.map((r) => r.pkg.normalization.gapUsd)),
    widestRouteName: widestBucket?.shortName ?? "—",
    widestRouteMinUsd: widestBucket?.minAllInUsd ?? 0,
    widestRouteMaxUsd: widestBucket?.maxAllInUsd ?? 0,
    inversionCount,
    bestInversion,
  };
}

export interface TransparencyMetricRow {
  key: string;
  label: string;
  description: string;
  overallCount: number;
  overallTotal: number;
  overallPct: number;
  localCount: number;
  localTotal: number;
  localPct: number;
  intlCount: number;
  intlTotal: number;
  intlPct: number;
}

function isSubstantiveWeatherNote(note: string | null | undefined): boolean {
  if (!note) return false;
  const trimmed = note.trim().toLowerCase();
  if (trimmed.length < 8) return false;
  if (
    trimmed.includes("not documented") ||
    trimmed.includes("not stated") ||
    trimmed.includes("not publicly") ||
    trimmed.includes("not applicable") ||
    trimmed.includes("unknown")
  ) {
    return false;
  }
  return true;
}

function hasPublishedPrice(c: EnrichedCompany): boolean {
  return c.pricingTransparency === "published_itemized" || c.pricingTransparency === "published_summary";
}

function hasVerifiedRegistry(c: EnrichedCompany): boolean {
  return c.credentials.some((cred) => cred.epistemicState === "verified");
}

function hasTaanVerified(c: EnrichedCompany): boolean {
  return c.credentials.some(
    (cred) =>
      (cred.authorityId === "taan" || cred.authorityId === "taan-pokhara") &&
      cred.epistemicState === "verified"
  );
}

function hasTaanAnyDisclosure(c: EnrichedCompany): boolean {
  return c.credentials.some(
    (cred) =>
      (cred.authorityId === "taan" || cred.authorityId === "taan-pokhara") &&
      (cred.epistemicState === "verified" || cred.epistemicState === "company_disclosed")
  );
}

export function computeTransparencyStats(dataset: LoadedDataset) {
  const all = dataset.companies;
  const local = all.filter((c) => c.operatorRole === "direct_nepal_operator");
  const intl = all.filter((c) => c.operatorRole !== "direct_nepal_operator");

  const makeOperatorMetric = (
    key: string,
    label: string,
    description: string,
    predicate: (c: EnrichedCompany) => boolean
  ): TransparencyMetricRow => {
    const overallCount = all.filter(predicate).length;
    const localCount = local.filter(predicate).length;
    const intlCount = intl.filter(predicate).length;
    return {
      key,
      label,
      description,
      overallCount,
      overallTotal: all.length,
      overallPct: pct(overallCount, all.length),
      localCount,
      localTotal: local.length,
      localPct: pct(localCount, local.length),
      intlCount,
      intlTotal: intl.length,
      intlPct: pct(intlCount, intl.length),
    };
  };

  const allPkgs = all.flatMap((c) => c.packages.map((p) => ({ c, p })));
  const localPkgs = allPkgs.filter((x) => x.c.operatorRole === "direct_nepal_operator");
  const intlPkgs = allPkgs.filter((x) => x.c.operatorRole !== "direct_nepal_operator");

  const makePkgMetric = (
    key: string,
    label: string,
    description: string,
    predicate: (p: EnrichedPackage) => boolean
  ): TransparencyMetricRow => {
    const overallCount = allPkgs.filter((x) => predicate(x.p)).length;
    const localCount = localPkgs.filter((x) => predicate(x.p)).length;
    const intlCount = intlPkgs.filter((x) => predicate(x.p)).length;
    return {
      key,
      label,
      description,
      overallCount,
      overallTotal: allPkgs.length,
      overallPct: pct(overallCount, allPkgs.length),
      localCount,
      localTotal: localPkgs.length,
      localPct: pct(localCount, localPkgs.length),
      intlCount,
      intlTotal: intlPkgs.length,
      intlPct: pct(intlCount, intlPkgs.length),
    };
  };

  const operatorMetrics: TransparencyMetricRow[] = [
    makeOperatorMetric(
      "published_pricing",
      "Publishes upfront pricing online",
      "Shows itemized or summary package rates instead of requiring an email quote first.",
      hasPublishedPrice
    ),
    makeOperatorMetric(
      "itemized_pricing",
      "Publishes itemized inclusions & pricing",
      "Lists specific included vs. excluded items alongside the headline USD price.",
      (c) => c.pricingTransparency === "published_itemized"
    ),
    makeOperatorMetric(
      "any_verified_registry",
      "At least one officially verified record",
      "Confirmed directly on a public registry such as TAAN, TAAN Gandaki, or Certified B Corp.",
      hasVerifiedRegistry
    ),
    makeOperatorMetric(
      "founding_year",
      "Publishes founding year",
      "States a verifiable operating start year on public pages.",
      (c) => c.foundedYear !== null
    ),
    makeOperatorMetric(
      "female_guides",
      "Documents female guide availability",
      "Publicly confirms female guide options or women-led trekking teams.",
      (c) =>
        c.femaleGuideStatus === "verified" || c.femaleGuideStatus === "company_disclosed"
    ),
    makeOperatorMetric(
      "heli_support",
      "Documents helicopter evacuation coordination",
      "States emergency evacuation or helicopter support procedures publicly.",
      (c) =>
        c.heliSupportStatus === "verified" || c.heliSupportStatus === "company_disclosed"
    ),
  ];

  const taanVerifiedCount = local.filter(hasTaanVerified).length;
  const taanAnyDisclosureCount = local.filter(hasTaanAnyDisclosure).length;

  const packageMetrics: TransparencyMetricRow[] = [
    makePkgMetric(
      "porter_ratio",
      "Discloses porter-to-trekker ratio",
      "Specifies porter staffing ratio (e.g., 1:2) on the published package page.",
      (p) => Boolean(p.porterRatio && p.porterRatio.trim().length > 0)
    ),
    makePkgMetric(
      "weather_delay_note",
      "States flight / weather-delay policy",
      "Includes a concrete note explaining how domestic flight delays or reroutes are handled.",
      (p) => isSubstantiveWeatherNote(p.weatherDelayPolicyNote)
    ),
  ];

  const verifiedOperators = all
    .filter(hasVerifiedRegistry)
    .sort((a, b) => a.brandName.localeCompare(b.brandName));

  return {
    totalOperators: all.length,
    localOperators: local.length,
    intlOperators: intl.length,
    totalPackages: allPkgs.length,
    taanVerifiedCount,
    taanVerifiedPct: pct(taanVerifiedCount, local.length),
    taanAnyDisclosureCount,
    taanAnyDisclosurePct: pct(taanAnyDisclosureCount, local.length),
    anyVerifiedCount: verifiedOperators.length,
    anyVerifiedPct: pct(verifiedOperators.length, all.length),
    publishedPricingCount: all.filter(hasPublishedPrice).length,
    publishedPricingPct: pct(all.filter(hasPublishedPrice).length, all.length),
    itemizedPricingCount: all.filter((c) => c.pricingTransparency === "published_itemized").length,
    itemizedPricingPct: pct(
      all.filter((c) => c.pricingTransparency === "published_itemized").length,
      all.length
    ),
    operatorMetrics,
    packageMetrics,
    verifiedOperators,
  };
}

export interface CensusDistributionRow {
  label: string;
  count: number;
  sharePct: number;
  note?: string;
}

export function computeOperatorCensusStats(dataset: LoadedDataset) {
  const all = dataset.companies;
  const total = all.length;

  const row = (label: string, count: number, denom = total, note?: string): CensusDistributionRow => ({
    label,
    count,
    sharePct: pct(count, denom),
    note,
  });

  const kathmanduCount = all.filter((c) => c.hqCountry === "NP" && c.hqCity === "Kathmandu").length;
  const pokharaCount = all.filter((c) => c.hqCountry === "NP" && c.hqCity === "Pokhara").length;
  const otherNepalCount = all.filter(
    (c) => c.hqCountry === "NP" && c.hqCity !== "Kathmandu" && c.hqCity !== "Pokhara"
  ).length;
  const ukCount = all.filter((c) => c.hqCountry === "GB").length;
  const usCount = all.filter((c) => c.hqCountry === "US").length;
  const auCount = all.filter((c) => c.hqCountry === "AU").length;
  const otherIntlCount = all.filter(
    (c) => c.hqCountry !== "NP" && c.hqCountry !== "GB" && c.hqCountry !== "US" && c.hqCountry !== "AU"
  ).length;

  const geographyRows: CensusDistributionRow[] = [
    row("Kathmandu, Nepal", kathmanduCount),
    row("Pokhara, Nepal", pokharaCount),
    ...(otherNepalCount > 0 ? [row("Other Nepal hubs", otherNepalCount)] : []),
    row("United Kingdom", ukCount),
    row("United States", usCount),
    row("Australia", auCount),
    row("Other international", otherIntlCount),
  ].filter((r) => r.count > 0);

  const roleRows: CensusDistributionRow[] = [
    row(
      "Direct Nepal operator",
      all.filter((c) => c.operatorRole === "direct_nepal_operator").length,
      total,
      "Kathmandu or Pokhara agency running treks directly on the ground"
    ),
    row(
      "International brand (local partner)",
      all.filter((c) => c.operatorRole === "intl_reseller_dmc").length,
      total,
      "Overseas seller operating via a local Nepal ground agency"
    ),
    row(
      "International brand (own Nepal team)",
      all.filter((c) => c.operatorRole === "intl_own_nepal_ops").length,
      total,
      "Overseas operator running owned offices/teams in Nepal"
    ),
  ];

  const foundingRows: CensusDistributionRow[] = [
    row("Before 1995", all.filter((c) => c.foundedYear !== null && c.foundedYear < 1995).length),
    row(
      "1995–2004",
      all.filter((c) => c.foundedYear !== null && c.foundedYear >= 1995 && c.foundedYear <= 2004)
        .length
    ),
    row(
      "2005–2014",
      all.filter((c) => c.foundedYear !== null && c.foundedYear >= 2005 && c.foundedYear <= 2014)
        .length
    ),
    row(
      "2015–present",
      all.filter((c) => c.foundedYear !== null && c.foundedYear >= 2015).length
    ),
    row("Not published", all.filter((c) => c.foundedYear === null).length),
  ];

  const routeRows: CensusDistributionRow[] = dataset.routes.map((route) => {
    const listedCount = all.filter((c) => c.routeSlugs.includes(route.slug)).length;
    const pricedCount = all.filter((c) => c.packages.some((p) => p.routeSlug === route.slug)).length;
    return row(route.name, listedCount, total, `${pricedCount} with published 2027 pricing`);
  });

  const budgetRows: CensusDistributionRow[] = [
    row("Budget", all.filter((c) => c.budgetTier === "budget").length),
    row("Mid-range", all.filter((c) => c.budgetTier === "mid_range").length),
    row("Premium", all.filter((c) => c.budgetTier === "premium").length),
    row("Luxury", all.filter((c) => c.budgetTier === "luxury").length),
  ];

  const lodgeRows: CensusDistributionRow[] = [
    row("Standard teahouses", all.filter((c) => c.lodgeTier === "standard_teahouse").length),
    row("Upgraded teahouses", all.filter((c) => c.lodgeTier === "upgraded_teahouse").length),
    row("Luxury mountain lodges", all.filter((c) => c.lodgeTier === "true_luxury_lodge").length),
  ];

  const totalPackages = all.reduce((sum, c) => sum + c.packages.length, 0);

  return {
    totalOperators: total,
    nepalOperators: all.filter((c) => c.operatorRole === "direct_nepal_operator").length,
    intlOperators: all.filter((c) => c.operatorRole !== "direct_nepal_operator").length,
    kathmanduCount,
    pokharaCount,
    womenLedCount: all.filter((c) => c.womenLed).length,
    totalPackages,
    geographyRows,
    roleRows,
    foundingRows,
    routeRows,
    budgetRows,
    lodgeRows,
  };
}

export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function toCsv<T extends Record<string, unknown>>(rows: readonly T[]): string {
  if (rows.length === 0) return "";
  const headers = Object.keys(rows[0]);
  const lines = [headers.join(",")];
  for (const row of rows) {
    lines.push(headers.map((h) => escapeCsvCell(row[h])).join(","));
  }
  return `${lines.join("\n")}\n`;
}

export function buildOpenDatasetExports(dataset: LoadedDataset) {
  const operators = dataset.companies.map((c) => ({
    slug: c.slug,
    brand_name: c.brandName,
    legal_name: c.legalName ?? "",
    operator_role: c.operatorRole,
    hq_city: c.hqCity,
    hq_country: c.hqCountry,
    founded_year: c.foundedYear ?? "",
    budget_tier: c.budgetTier,
    lodge_tier: c.lodgeTier,
    pricing_transparency: c.pricingTransparency,
    taan_status: c.taanStatus,
    verified_registries: c.verifiedCredentialLabels.join(" | "),
    women_led: c.womenLed,
    female_guide_status: c.femaleGuideStatus,
    routes_covered: c.routeSlugs.join(" | "),
    priced_package_count: c.packages.length,
    lowest_estimated_all_in_usd: c.minNormalizedUsd ?? "",
    website_url: c.websiteUrl,
    last_checked: c.lastFullAuditAt,
  }));

  const packages = dataset.companies.flatMap((c) =>
    c.packages.map((p) => ({
      package_id: p.id,
      company_slug: c.slug,
      company_name: c.brandName,
      operator_role: c.operatorRole,
      route_slug: p.routeSlug,
      route_name: p.routeName,
      season_year: p.seasonYear,
      package_name: p.packageName,
      duration_days: p.durationDays,
      pricing_basis: p.pricingBasis,
      lodge_tier: p.lodgeTier,
      advertised_price_usd: p.advertisedPriceUsd,
      added_allowance_usd: p.normalization.gapUsd,
      estimated_all_in_usd: p.normalization.normalizedAllInUsd,
      porter_ratio: p.porterRatio ?? "",
      weather_delay_policy_note: p.weatherDelayPolicyNote,
      verified_at: p.verifiedAt,
    }))
  );

  return { operators, packages };
}

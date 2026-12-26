import type { InclusionStatus } from "@/lib/validation/schemas";
import { formatUsd } from "@/lib/utils";
import type { EnrichedCompany, EnrichedPackage } from "./repository";
import {
  formatCountryName,
  formatFemaleGuideSummary,
  formatLodgeTier,
  formatOperatorRole,
  formatPricingTransparency,
} from "./companyProfile";
import { formatBudgetLabel } from "./directory";

export type ComparisonRowGroup =
  | "Everest Base Camp pricing"
  | "Background & registrations"
  | "Operations & safety"
  | "Staff welfare & fit";

export interface ComparisonItem {
  slug: string;
  brandName: string;
  operatorRole: EnrichedCompany["operatorRole"];
  roleLabel: string;
  hqLabel: string;
  foundedYear: number | null;
  budgetLabel: string;
  lodgeLabel: string;
  groupSizeLabel: string;
  privateLabel: string;
  womenLed: boolean;
  femaleGuideLabel: string;
  officeLabel: string;
  registryLabel: string;
  registryVerified: boolean;
  advertisedEbcUsd: number | null;
  addedEbcUsd: number | null;
  allInEbcUsd: number | null;
  ebcDurationLabel: string;
  ebcPacingLabel: string;
  ebcRamechhap: string;
  ebcMeals: string;
  ebcDrinkingWater: string;
  ebcWeatherDelay: string;
  ebcPorterRatio: string;
  porterPolicy: string;
  staffInsurance: string;
  rescuePolicy: string;
  pricingLabel: string;
  completenessPct: number;
  bestFor: string;
  notIdealFor: string;
}

export type ComparisonRowKind =
  | "text"
  | "price_advertised"
  | "price_added"
  | "price_all_in"
  | "status"
  | "completeness";

export interface ComparisonRowSpec {
  id: string;
  group: ComparisonRowGroup;
  label: string;
  kind?: ComparisonRowKind;
  getValue: (c: ComparisonItem) => string;
}

const EPISTEMIC_PLAIN: Record<string, string> = {
  verified: "Verified",
  company_disclosed: "Company-reported",
  not_publicly_documented: "Not published",
  not_applicable: "Not applicable",
  disputed_under_review: "Under review",
};

const INCLUSION_PLAIN: Record<InclusionStatus, string> = {
  included: "Included",
  excluded: "Excluded",
  optional_addon: "Optional add-on",
  not_documented: "Not documented",
};

const AUTHORITY_SHORT: Record<string, string> = {
  taan: "TAAN",
  "taan-pokhara": "TAAN Pokhara",
  "uk-atol": "UK ATOL",
  "uk-abtot": "UK ABTOT",
  "b-corp": "B Corp",
  nma: "NMA",
  ocr: "OCR Nepal",
  dot: "DoT Nepal",
};

function formatInclusion(status: InclusionStatus | undefined): string {
  if (!status) return "Prices on request";
  return INCLUSION_PLAIN[status] ?? "Not documented";
}

function formatRegistry(company: EnrichedCompany): {
  label: string;
  verified: boolean;
} {
  const priorityCred =
    company.credentials.find((cr) => cr.authorityId === "taan") ??
    company.credentials.find((cr) => cr.authorityId === "taan-pokhara") ??
    company.credentials.find((cr) => cr.authorityId === "uk-atol") ??
    company.credentials.find((cr) => cr.epistemicState === "verified") ??
    company.credentials[0];

  if (!priorityCred) {
    return { label: "Not published", verified: false };
  }

  const name =
    AUTHORITY_SHORT[priorityCred.authorityId] ??
    priorityCred.authorityId.replace(/-/g, " ").toUpperCase();
  const status = EPISTEMIC_PLAIN[priorityCred.epistemicState] ?? "Not published";
  return {
    label: `${name} — ${status}`,
    verified: priorityCred.epistemicState === "verified",
  };
}

export function toComparisonItem(company: EnrichedCompany): ComparisonItem {
  const ebc = company.primaryEbcPackage;
  const findClaim = (key: string) => company.claims.find((cl) => cl.attributeKey === key);
  const registry = formatRegistry(company);

  const advertisedEbcUsd = ebc ? ebc.normalization.advertisedPriceUsd : null;
  const allInEbcUsd = ebc ? ebc.normalization.normalizedAllInUsd : null;
  const addedEbcUsd =
    advertisedEbcUsd !== null && allInEbcUsd !== null
      ? Math.max(0, allInEbcUsd - advertisedEbcUsd)
      : null;

  const ebcDurationLabel = ebc
    ? `${ebc.durationDays} days (${ebc.acclimatizationDays} rest)`
    : "Prices on request";

  const ebcPacingLabel = ebc
    ? ebc.normalization.wmsAcclimatizationAligned
      ? `Recommended rest days (${ebc.durationDays}d · ${ebc.acclimatizationDays} rest)`
      : `Faster pace (${ebc.durationDays}d · ${ebc.acclimatizationDays} rest)`
    : "Not published";

  return {
    slug: company.slug,
    brandName: company.brandName,
    operatorRole: company.operatorRole,
    roleLabel: formatOperatorRole(company.operatorRole),
    hqLabel: `${company.hqCity}, ${formatCountryName(company.hqCountry)}`,
    foundedYear: company.foundedYear,
    budgetLabel: formatBudgetLabel(company.budgetTier),
    lodgeLabel: formatLodgeTier(company.lodgeTier),
    groupSizeLabel:
      company.groupSizeMin && company.groupSizeMax
        ? `${company.groupSizeMin}–${company.groupSizeMax} trekkers`
        : "Custom",
    privateLabel: company.privateAvailable ? "Available" : "Small-group only",
    womenLed: company.womenLed,
    femaleGuideLabel: formatFemaleGuideSummary(company),
    officeLabel: EPISTEMIC_PLAIN[company.officeVerifiedStatus] ?? "Not published",
    registryLabel: registry.label,
    registryVerified: registry.verified,
    advertisedEbcUsd,
    addedEbcUsd,
    allInEbcUsd,
    ebcDurationLabel,
    ebcPacingLabel,
    ebcRamechhap: ebc ? formatInclusion(ebc.inclusions.ramechhap_transfer) : "Prices on request",
    ebcMeals: ebc ? formatInclusion(ebc.inclusions.trail_meals) : "Prices on request",
    ebcDrinkingWater: ebc ? formatInclusion(ebc.inclusions.drinking_water) : "Prices on request",
    ebcWeatherDelay: ebc
      ? formatInclusion(ebc.inclusions.weather_delay_coverage)
      : "Prices on request",
    ebcPorterRatio: ebc?.porterRatio ?? "Not documented",
    porterPolicy: findClaim("porter_max_weight")?.valueText ?? "Not published",
    staffInsurance:
      EPISTEMIC_PLAIN[findClaim("staff_insurance")?.epistemicState ?? "not_publicly_documented"] ??
      "Not published",
    rescuePolicy:
      EPISTEMIC_PLAIN[findClaim("rescue_policy")?.epistemicState ?? "not_publicly_documented"] ??
      "Not published",
    pricingLabel: formatPricingTransparency(company.pricingTransparency),
    completenessPct: company.completenessPct,
    bestFor: company.bestSuitedFor[0] ?? "Not specified",
    notIdealFor: company.notIdealFor[0] ?? "Not specified",
  };
}

export const COMPARISON_GROUPS: ComparisonRowGroup[] = [
  "Everest Base Camp pricing",
  "Background & registrations",
  "Operations & safety",
  "Staff welfare & fit",
];

export const COMPARISON_ROWS: ComparisonRowSpec[] = [
  // 1. Everest Base Camp pricing
  {
    id: "advertised-price",
    group: "Everest Base Camp pricing",
    label: "Advertised EBC price",
    kind: "price_advertised",
    getValue: (c) => (c.advertisedEbcUsd !== null ? formatUsd(c.advertisedEbcUsd) : "Prices on request"),
  },
  {
    id: "added-costs",
    group: "Everest Base Camp pricing",
    label: "Typical extra costs added",
    kind: "price_added",
    getValue: (c) => (c.addedEbcUsd !== null ? `+${formatUsd(c.addedEbcUsd)}` : "—"),
  },
  {
    id: "all-in-price",
    group: "Everest Base Camp pricing",
    label: "Estimated all-in EBC cost",
    kind: "price_all_in",
    getValue: (c) => (c.allInEbcUsd !== null ? `~${formatUsd(c.allInEbcUsd)}` : "Prices on request"),
  },
  {
    id: "pricing-transparency",
    group: "Everest Base Camp pricing",
    label: "Pricing publication",
    getValue: (c) => c.pricingLabel,
  },
  {
    id: "ramechhap-transfer",
    group: "Everest Base Camp pricing",
    label: "Ramechhap transfer",
    kind: "status",
    getValue: (c) => c.ebcRamechhap,
  },
  {
    id: "trail-meals",
    group: "Everest Base Camp pricing",
    label: "Trail meals included",
    kind: "status",
    getValue: (c) => c.ebcMeals,
  },
  {
    id: "drinking-water",
    group: "Everest Base Camp pricing",
    label: "Safe drinking water",
    kind: "status",
    getValue: (c) => c.ebcDrinkingWater,
  },
  {
    id: "weather-delay",
    group: "Everest Base Camp pricing",
    label: "Weather-delay nights",
    kind: "status",
    getValue: (c) => c.ebcWeatherDelay,
  },

  // 2. Background & registrations
  {
    id: "operator-role",
    group: "Background & registrations",
    label: "Operator type",
    getValue: (c) => c.roleLabel,
  },
  {
    id: "headquarters",
    group: "Background & registrations",
    label: "Headquarters",
    getValue: (c) => c.hqLabel,
  },
  {
    id: "founded",
    group: "Background & registrations",
    label: "Founded",
    getValue: (c) => (c.foundedYear ? String(c.foundedYear) : "Not published"),
  },
  {
    id: "office-check",
    group: "Background & registrations",
    label: "Physical office check",
    kind: "status",
    getValue: (c) => c.officeLabel,
  },
  {
    id: "registry-check",
    group: "Background & registrations",
    label: "Primary registration / listing",
    kind: "status",
    getValue: (c) => c.registryLabel,
  },
  {
    id: "completeness",
    group: "Background & registrations",
    label: "Public-record completeness",
    kind: "completeness",
    getValue: (c) => `${c.completenessPct}%`,
  },

  // 3. Operations & safety
  {
    id: "ebc-pacing",
    group: "Operations & safety",
    label: "EBC acclimatization pacing",
    getValue: (c) => c.ebcPacingLabel,
  },
  {
    id: "lodge-tier",
    group: "Operations & safety",
    label: "Accommodation level",
    getValue: (c) => c.lodgeLabel,
  },
  {
    id: "budget-tier",
    group: "Operations & safety",
    label: "Price category",
    getValue: (c) => c.budgetLabel,
  },
  {
    id: "group-size",
    group: "Operations & safety",
    label: "Typical group size",
    getValue: (c) => c.groupSizeLabel,
  },
  {
    id: "private-trips",
    group: "Operations & safety",
    label: "Private departures",
    getValue: (c) => c.privateLabel,
  },
  {
    id: "rescue-policy",
    group: "Operations & safety",
    label: "Evacuation policy disclosed",
    kind: "status",
    getValue: (c) => c.rescuePolicy,
  },

  // 4. Staff welfare & fit
  {
    id: "female-guides",
    group: "Staff welfare & fit",
    label: "Female guide availability",
    getValue: (c) => c.femaleGuideLabel,
  },
  {
    id: "porter-ratio",
    group: "Staff welfare & fit",
    label: "Porter ratio (EBC)",
    getValue: (c) => c.ebcPorterRatio,
  },
  {
    id: "porter-weight",
    group: "Staff welfare & fit",
    label: "Porter max load policy",
    getValue: (c) => c.porterPolicy,
  },
  {
    id: "staff-insurance",
    group: "Staff welfare & fit",
    label: "Staff insurance disclosed",
    kind: "status",
    getValue: (c) => c.staffInsurance,
  },
  {
    id: "best-for",
    group: "Staff welfare & fit",
    label: "Best suited for",
    getValue: (c) => c.bestFor,
  },
  {
    id: "not-ideal-for",
    group: "Staff welfare & fit",
    label: "Less suited for",
    getValue: (c) => c.notIdealFor,
  },
];

/**
 * Returns the slug of the strictly lowest all-in EBC price among the given items
 * only when at least 2 items have published EBC prices and there is no tie.
 * Purely factual price comparison (zero star ratings or editorial scores).
 */
export function getLowestPricedSlug(items: ComparisonItem[]): string | null {
  const priced = items.filter((item) => item.allInEbcUsd !== null);
  if (priced.length < 2) return null;

  let minUsd = Infinity;
  for (const item of priced) {
    if (item.allInEbcUsd! < minUsd) {
      minUsd = item.allInEbcUsd!;
    }
  }

  const tied = priced.filter((item) => item.allInEbcUsd === minUsd);
  return tied.length === 1 ? tied[0].slug : null;
}

export interface MatchupDisplayRoute {
  routeSlug: string;
  routeName: string;
  routeShortLabel: string;
  pkgA: EnrichedPackage | null;
  pkgB: EnrichedPackage | null;
  lowestSlug: string | null;
  maxBarUsd: number;
}

const MATCHUP_ROUTE_META: Record<string, { routeName: string; routeShortLabel: string }> = {
  "everest-base-camp": { routeName: "Everest Base Camp", routeShortLabel: "EBC" },
  "annapurna-circuit": { routeName: "Annapurna Circuit", routeShortLabel: "Annapurna Circuit" },
  "annapurna-base-camp": {
    routeName: "Annapurna Base Camp",
    routeShortLabel: "Annapurna Base Camp",
  },
  "manaslu-circuit": { routeName: "Manaslu Circuit", routeShortLabel: "Manaslu Circuit" },
  "langtang-valley": { routeName: "Langtang Valley", routeShortLabel: "Langtang Valley" },
  "upper-mustang": { routeName: "Upper Mustang", routeShortLabel: "Upper Mustang" },
  "kanchenjunga": { routeName: "Kanchenjunga", routeShortLabel: "Kanchenjunga" },
};

const NON_EBC_PRIORITY = [
  "annapurna-circuit",
  "annapurna-base-camp",
  "manaslu-circuit",
  "langtang-valley",
  "upper-mustang",
  "kanchenjunga",
];

/**
 * Picks the most useful benchmark route to showcase in matchup snapshot cards:
 * 1. Shared Everest Base Camp packages
 * 2. First shared non-EBC route (AC -> ABC -> Manaslu -> Langtang)
 * 3. Either operator's EBC package
 * 4. First non-EBC route where either operator publishes a package
 * 5. Fallback EBC empty state (both quote-only)
 */
export function pickMatchupDisplayRoute(
  compA: EnrichedCompany,
  compB: EnrichedCompany
): MatchupDisplayRoute {
  const findPkg = (comp: EnrichedCompany, slug: string): EnrichedPackage | null =>
    comp.packages.find((p) => p.routeSlug === slug) ?? null;

  const buildResult = (
    slug: string,
    pkgA: EnrichedPackage | null,
    pkgB: EnrichedPackage | null
  ): MatchupDisplayRoute => {
    const meta = MATCHUP_ROUTE_META[slug] ?? { routeName: slug, routeShortLabel: slug };
    let lowestSlug: string | null = null;
    if (pkgA && pkgB) {
      const aUsd = pkgA.normalization.normalizedAllInUsd;
      const bUsd = pkgB.normalization.normalizedAllInUsd;
      if (aUsd < bUsd) lowestSlug = compA.slug;
      else if (bUsd < aUsd) lowestSlug = compB.slug;
    }
    const maxBarUsd = Math.max(
      pkgA?.normalization.normalizedAllInUsd ?? 0,
      pkgB?.normalization.normalizedAllInUsd ?? 0,
      1
    );
    return {
      routeSlug: slug,
      routeName: meta.routeName,
      routeShortLabel: meta.routeShortLabel,
      pkgA,
      pkgB,
      lowestSlug,
      maxBarUsd,
    };
  };

  // 1. Both have EBC
  const ebcA = findPkg(compA, "everest-base-camp");
  const ebcB = findPkg(compB, "everest-base-camp");
  if (ebcA && ebcB) return buildResult("everest-base-camp", ebcA, ebcB);

  // 2. Shared non-EBC route
  for (const slug of NON_EBC_PRIORITY) {
    const pkgA = findPkg(compA, slug);
    const pkgB = findPkg(compB, slug);
    if (pkgA && pkgB) return buildResult(slug, pkgA, pkgB);
  }

  // 3. Either has EBC
  if (ebcA || ebcB) return buildResult("everest-base-camp", ebcA, ebcB);

  // 4. First non-EBC route where either has a package
  for (const slug of NON_EBC_PRIORITY) {
    const pkgA = findPkg(compA, slug);
    const pkgB = findPkg(compB, slug);
    if (pkgA || pkgB) return buildResult(slug, pkgA, pkgB);
  }

  // 5. Neither publishes any benchmark package
  return buildResult("everest-base-camp", null, null);
}

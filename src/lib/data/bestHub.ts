import type { LoadedDataset } from "./repository";
import { BEST_HUBS, type BestHubConfig } from "./hubs";
import { DIRECTORY_ROUTE_MAP, formatBudgetLabel } from "./directory";
import {
  formatCountryName,
  formatLodgeTier,
  formatOperatorRole,
} from "./companyProfile";
import { formatUsd } from "@/lib/utils";

export interface HubCompanyRow {
  slug: string;
  brandName: string;
  operatorRole: string;
  roleLabel: string;
  isLocal: boolean;
  hqCity: string;
  countryLabel: string;
  foundedYear: number | null;
  budgetLabel: string;
  lodgeLabel: string;
  groupSizeLabel: string;
  womenLed: boolean;
  routeSlugs: string[];
  verifiedCredentialLabels: string[];
  completenessPct: number;
  topStrength: string;
  bestSuitedFor: string;
  priceRouteLabel: string | null;
  advertisedUsd: number | null;
  addedUsd: number | null;
  allInUsd: number | null;
}

export interface HubStats {
  count: number;
  totalChecked: number;
  localCount: number;
  pricedCount: number;
  minAllInUsd: number | null;
  maxAllInUsd: number | null;
  priceRangeLabel: string;
}

export interface HubRouteMeta {
  maxAltitudeLabel: string;
  typicalDaysLabel: string;
  protectedAreaName: string;
  restrictedArea: boolean;
}

export interface BestHubView {
  rows: HubCompanyRow[];
  stats: HubStats;
  routeMeta: HubRouteMeta | null;
  relatedHubs: Array<{ slug: string; shortTitle: string }>;
}

export function buildBestHubView(hub: BestHubConfig, dataset: LoadedDataset): BestHubView {
  const matching = dataset.companies.filter(hub.filter);

  const rows: HubCompanyRow[] = matching.map((c) => {
    const pkg =
      hub.category === "route"
        ? (c.packages.find((p) => p.routeSlug === hub.slug) ?? null)
        : (c.primaryEbcPackage ?? c.packages[0] ?? null);

    const advertisedUsd = pkg ? pkg.advertisedPriceUsd : null;
    const allInUsd = pkg ? pkg.normalization.normalizedAllInUsd : null;
    const addedUsd =
      advertisedUsd !== null && allInUsd !== null ? Math.max(0, allInUsd - advertisedUsd) : null;
    const routeMetaEntry = pkg ? DIRECTORY_ROUTE_MAP[pkg.routeSlug] : null;

    return {
      slug: c.slug,
      brandName: c.brandName,
      operatorRole: c.operatorRole,
      roleLabel: formatOperatorRole(c.operatorRole),
      isLocal: c.operatorRole === "direct_nepal_operator",
      hqCity: c.hqCity,
      countryLabel: formatCountryName(c.hqCountry),
      foundedYear: c.foundedYear,
      budgetLabel: formatBudgetLabel(c.budgetTier),
      lodgeLabel: formatLodgeTier(c.lodgeTier),
      groupSizeLabel:
        c.groupSizeMin && c.groupSizeMax ? `${c.groupSizeMin}–${c.groupSizeMax} trekkers` : "Custom",
      womenLed: c.womenLed,
      routeSlugs: c.routeSlugs,
      verifiedCredentialLabels: c.verifiedCredentialLabels,
      completenessPct: c.completenessPct,
      topStrength: c.strengths[0] ?? c.editorialSummary,
      bestSuitedFor: c.bestSuitedFor[0] ?? "General Nepal trekking",
      priceRouteLabel: pkg ? (routeMetaEntry?.label ?? pkg.routeName) : null,
      advertisedUsd,
      addedUsd,
      allInUsd,
    };
  });

  // Sort priced operators low-to-high first, then quote-only alphabetically
  rows.sort((a, b) => {
    const aPriced = a.allInUsd !== null;
    const bPriced = b.allInUsd !== null;
    if (aPriced !== bPriced) return aPriced ? -1 : 1;
    if (a.allInUsd !== null && b.allInUsd !== null && a.allInUsd !== b.allInUsd) {
      return a.allInUsd - b.allInUsd;
    }
    return a.brandName.localeCompare(b.brandName);
  });

  const pricedValues = rows
    .map((r) => r.allInUsd)
    .filter((v): v is number => v !== null);

  const minAllInUsd = pricedValues.length > 0 ? Math.min(...pricedValues) : null;
  const maxAllInUsd = pricedValues.length > 0 ? Math.max(...pricedValues) : null;

  let priceRangeLabel = "Quote on request";
  if (minAllInUsd !== null && maxAllInUsd !== null) {
    priceRangeLabel =
      minAllInUsd === maxAllInUsd
        ? `~${formatUsd(minAllInUsd)}`
        : `${formatUsd(minAllInUsd)}–${formatUsd(maxAllInUsd)}`;
  }

  const stats: HubStats = {
    count: rows.length,
    totalChecked: dataset.companies.length,
    localCount: rows.filter((r) => r.isLocal).length,
    pricedCount: pricedValues.length,
    minAllInUsd,
    maxAllInUsd,
    priceRangeLabel,
  };

  let routeMeta: HubRouteMeta | null = null;
  if (hub.category === "route") {
    const route = dataset.routeMap[hub.slug];
    if (route) {
      const durations = matching
        .map((c) => c.packages.find((p) => p.routeSlug === hub.slug)?.durationDays ?? null)
        .filter((d): d is number => d !== null);
      const typicalDaysLabel =
        durations.length > 0
          ? Math.min(...durations) === Math.max(...durations)
            ? `${Math.min(...durations)} days`
            : `${Math.min(...durations)}–${Math.max(...durations)} days`
          : `~${route.typicalDays} days`;

      routeMeta = {
        maxAltitudeLabel: `${route.maxAltitudeM.toLocaleString("en-US")} m`,
        typicalDaysLabel,
        protectedAreaName: route.protectedAreaName,
        restrictedArea: route.restrictedArea,
      };
    }
  }

  const siblings = BEST_HUBS.filter(
    (h) => h.slug !== hub.slug && h.category === hub.category
  );
  const topRoutes = BEST_HUBS.filter(
    (h) => h.slug !== hub.slug && h.category !== hub.category && h.category === "route"
  );
  const fallbackOthers = BEST_HUBS.filter(
    (h) => h.slug !== hub.slug && h.category !== hub.category && h.category !== "route"
  );
  const relatedHubs = [...siblings, ...topRoutes, ...fallbackOthers]
    .slice(0, 6)
    .map((h) => ({ slug: h.slug, shortTitle: h.shortTitle }));

  return { rows, stats, routeMeta, relatedHubs };
}

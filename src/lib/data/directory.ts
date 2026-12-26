import type { LoadedDataset } from "./repository";
import {
  formatCountryName,
  formatLodgeTier,
  formatOperatorRole,
  formatPricingTransparency,
} from "./companyProfile";

export interface DirectoryRouteMeta {
  slug: string;
  label: string;
  shortLabel: string;
}

export const DIRECTORY_ROUTES: DirectoryRouteMeta[] = [
  { slug: "everest-base-camp", label: "Everest Base Camp", shortLabel: "EBC" },
  { slug: "annapurna-base-camp", label: "Annapurna Base Camp", shortLabel: "ABC" },
  { slug: "annapurna-circuit", label: "Annapurna Circuit", shortLabel: "AC" },
  { slug: "manaslu-circuit", label: "Manaslu Circuit", shortLabel: "Manaslu" },
  { slug: "langtang-valley", label: "Langtang Valley", shortLabel: "Langtang" },
  { slug: "upper-mustang", label: "Upper Mustang", shortLabel: "Mustang" },
  { slug: "kanchenjunga", label: "Kanchenjunga", shortLabel: "Kanchenjunga" },
];

export const DIRECTORY_ROUTE_MAP: Record<string, DirectoryRouteMeta> = Object.fromEntries(
  DIRECTORY_ROUTES.map((r) => [r.slug, r])
);

export interface DirectoryCompanyItem {
  slug: string;
  brandName: string;
  operatorRole: string;
  roleLabel: string;
  hqCity: string;
  countryLabel: string;
  foundedYear: number | null;
  budgetTier: string;
  budgetLabel: string;
  lodgeTier: string;
  lodgeLabel: string;
  pricingTransparency: string;
  pricingLabel: string;
  womenLed: boolean;
  privateAvailable: boolean;
  smallGroupAvailable: boolean;
  groupSizeLabel: string;
  routeSlugs: string[];
  verifiedCredentialLabels: string[];
  taanVerified: boolean;
  femaleGuideAvailable: boolean;
  completenessPct: number;
  topStrength: string;
  primaryRouteLabel: string | null;
  advertisedUsd: number | null;
  addedUsd: number | null;
  allInUsd: number | null;
}

export interface DirectoryRouteCount {
  slug: string;
  label: string;
  shortLabel: string;
  count: number;
}

export interface DirectoryStats {
  total: number;
  localCount: number;
  pricedCount: number;
  taanVerifiedCount: number;
}

export interface DirectoryFilterState {
  q: string;
  route: string;
  role: string;
  budget: string;
  pricing: "" | "priced" | "quote_only";
  taanVerified: boolean;
  womenOnly: boolean;
  luxuryLodge: boolean;
  privateOnly: boolean;
  sort: "recommended" | "price_asc" | "founded_asc" | "name_asc";
}

export const DEFAULT_DIRECTORY_FILTERS: DirectoryFilterState = {
  q: "",
  route: "",
  role: "",
  budget: "",
  pricing: "",
  taanVerified: false,
  womenOnly: false,
  luxuryLodge: false,
  privateOnly: false,
  sort: "recommended",
};

export function formatBudgetLabel(tier: string): string {
  switch (tier) {
    case "budget":
      return "Budget";
    case "mid_range":
      return "Mid-range";
    case "premium":
      return "Premium";
    case "luxury":
      return "Luxury";
    default:
      return tier;
  }
}

export function buildDirectoryData(dataset: LoadedDataset): {
  items: DirectoryCompanyItem[];
  routeCounts: DirectoryRouteCount[];
  stats: DirectoryStats;
} {
  const items: DirectoryCompanyItem[] = dataset.companies.map((c) => {
    const primaryPkg = c.primaryEbcPackage ?? c.packages[0] ?? null;
    const advertisedUsd = primaryPkg ? primaryPkg.advertisedPriceUsd : null;
    const allInUsd = primaryPkg ? primaryPkg.normalization.normalizedAllInUsd : null;
    const addedUsd =
      advertisedUsd !== null && allInUsd !== null ? Math.max(0, allInUsd - advertisedUsd) : null;
    const primaryRouteMeta = primaryPkg ? DIRECTORY_ROUTE_MAP[primaryPkg.routeSlug] : null;

    return {
      slug: c.slug,
      brandName: c.brandName,
      operatorRole: c.operatorRole,
      roleLabel: formatOperatorRole(c.operatorRole),
      hqCity: c.hqCity,
      countryLabel: formatCountryName(c.hqCountry),
      foundedYear: c.foundedYear,
      budgetTier: c.budgetTier,
      budgetLabel: formatBudgetLabel(c.budgetTier),
      lodgeTier: c.lodgeTier,
      lodgeLabel: formatLodgeTier(c.lodgeTier),
      pricingTransparency: c.pricingTransparency,
      pricingLabel: formatPricingTransparency(c.pricingTransparency),
      womenLed: c.womenLed,
      privateAvailable: c.privateAvailable,
      smallGroupAvailable: c.smallGroupAvailable,
      groupSizeLabel:
        c.groupSizeMin && c.groupSizeMax ? `${c.groupSizeMin}–${c.groupSizeMax} trekkers` : "Custom",
      routeSlugs: c.routeSlugs,
      verifiedCredentialLabels: c.verifiedCredentialLabels,
      taanVerified: c.taanStatus === "verified",
      femaleGuideAvailable:
        c.womenLed ||
        c.femaleGuideStatus === "verified" ||
        c.femaleGuideStatus === "company_disclosed",
      completenessPct: c.completenessPct,
      topStrength: c.strengths[0] ?? c.editorialSummary,
      primaryRouteLabel: primaryPkg
        ? (primaryRouteMeta?.label ?? primaryPkg.routeName)
        : null,
      advertisedUsd,
      addedUsd,
      allInUsd,
    };
  });

  const routeCounts: DirectoryRouteCount[] = DIRECTORY_ROUTES.map((route) => ({
    ...route,
    count: items.filter((item) => item.routeSlugs.includes(route.slug)).length,
  }));

  const stats: DirectoryStats = {
    total: items.length,
    localCount: items.filter((i) => i.operatorRole === "direct_nepal_operator").length,
    pricedCount: items.filter((i) => i.allInUsd !== null).length,
    taanVerifiedCount: items.filter((i) => i.taanVerified).length,
  };

  return { items, routeCounts, stats };
}

export function filterDirectoryCompanies(
  items: DirectoryCompanyItem[],
  filters: DirectoryFilterState
): DirectoryCompanyItem[] {
  const query = filters.q.trim().toLowerCase();

  const filtered = items.filter((c) => {
    if (query) {
      const matches =
        c.brandName.toLowerCase().includes(query) ||
        c.hqCity.toLowerCase().includes(query) ||
        c.countryLabel.toLowerCase().includes(query) ||
        c.topStrength.toLowerCase().includes(query);
      if (!matches) return false;
    }
    if (filters.route && !c.routeSlugs.includes(filters.route)) return false;
    if (filters.role && c.operatorRole !== filters.role) return false;
    if (filters.budget && c.budgetTier !== filters.budget) return false;
    if (filters.pricing === "priced" && c.allInUsd === null) return false;
    if (filters.pricing === "quote_only" && c.allInUsd !== null) return false;
    if (filters.taanVerified && !c.taanVerified) return false;
    if (filters.womenOnly && !c.femaleGuideAvailable) return false;
    if (filters.luxuryLodge && c.lodgeTier !== "true_luxury_lodge") return false;
    if (filters.privateOnly && !c.privateAvailable) return false;
    return true;
  });

  if (filters.sort === "recommended") {
    return filtered;
  }

  const sorted = [...filtered];
  if (filters.sort === "price_asc") {
    sorted.sort(
      (a, b) =>
        (a.allInUsd ?? 999999) - (b.allInUsd ?? 999999) ||
        a.brandName.localeCompare(b.brandName)
    );
  } else if (filters.sort === "founded_asc") {
    sorted.sort(
      (a, b) =>
        (a.foundedYear ?? 9999) - (b.foundedYear ?? 9999) ||
        a.brandName.localeCompare(b.brandName)
    );
  } else if (filters.sort === "name_asc") {
    sorted.sort((a, b) => a.brandName.localeCompare(b.brandName));
  }
  return sorted;
}

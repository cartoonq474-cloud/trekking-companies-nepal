import type { InclusionMatrix, InclusionStatus } from "@/lib/validation/schemas";
import type { EnrichedCompany, EnrichedPackage, LoadedDataset } from "./repository";
import { getEbcBenchmarks, getEbcRows } from "./homepage";
import { CURATED_MATCHUPS } from "./matchups";

export interface ProfileAddedItem {
  key: string;
  label: string;
  statusLabel: string;
  addedUsd: number;
}

export interface ProfilePackageView {
  id: string;
  routeSlug: string;
  routeName: string;
  packageName: string;
  seasonYear: string;
  durationDays: number;
  acclimatizationDays: number;
  pricingBasisLabel: string;
  singleSupplementUsd: number | null;
  porterRatio: string | null;
  weatherDelayPolicyNote: string;
  advertisedUsd: number;
  addedUsd: number;
  allInUsd: number;
  formulaVersion: string;
  saarcSavingsUsd: number;
  addedItems: ProfileAddedItem[];
  pacingAligned: boolean;
  pacingLabel: string;
  inclusions: InclusionMatrix;
}

export interface EbcMarketContext {
  companyAllInUsd: number;
  minUsd: number;
  maxUsd: number;
  avgLocalUsd: number;
  avgIntlUsd: number;
  sampleSize: number;
  markerPct: number;
  avgLocalPct: number;
  avgIntlPct: number;
}

export interface EditorialMatchupLink {
  matchupSlug: string;
  title: string;
  subtitle: string;
  otherCompany: EnrichedCompany;
}

export interface PeerComparisonResult {
  editorialMatchups: EditorialMatchupLink[];
  peers: EnrichedCompany[];
}

const COUNTRY_NAMES: Record<string, string> = {
  NP: "Nepal",
  GB: "United Kingdom",
  UK: "United Kingdom",
  US: "United States",
  USA: "United States",
  AU: "Australia",
  CA: "Canada",
  CH: "Switzerland",
  NZ: "New Zealand",
  DE: "Germany",
  FR: "France",
  NL: "Netherlands",
  IE: "Ireland",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function formatOperatorRole(role: EnrichedCompany["operatorRole"]): string {
  switch (role) {
    case "direct_nepal_operator":
      return "Nepal-based operator";
    case "intl_own_nepal_ops":
      return "International (own Nepal team)";
    case "intl_reseller_dmc":
      return "International brand (local partner)";
  }
}

export function formatLodgeTier(tier: EnrichedCompany["lodgeTier"]): string {
  switch (tier) {
    case "standard_teahouse":
      return "Standard teahouses";
    case "upgraded_teahouse":
      return "Upgraded teahouses";
    case "true_luxury_lodge":
      return "Luxury mountain lodges";
  }
}

export function formatPricingTransparency(
  transparency: EnrichedCompany["pricingTransparency"]
): string {
  switch (transparency) {
    case "published_itemized":
      return "Itemised online";
    case "published_summary":
      return "Summary online";
    case "quote_only":
      return "Quote on request";
  }
}

export function formatPricingBasis(basis: EnrichedPackage["pricingBasis"]): string {
  switch (basis) {
    case "group_per_person":
      return "Per person (small group)";
    case "2pax_private":
      return "Per person (2-person private)";
    case "solo_private":
      return "Solo private";
  }
}

export function formatCountryName(code: string): string {
  return COUNTRY_NAMES[code.trim().toUpperCase()] ?? code;
}

export function formatAuditDate(isoDate: string): string {
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return isoDate;
  const year = m[1];
  const monthIdx = Number(m[2]) - 1;
  const day = Number(m[3]);
  const month = MONTHS[monthIdx];
  if (!month) return isoDate;
  return `${day} ${month} ${year}`;
}

export function formatFemaleGuideSummary(company: EnrichedCompany): string {
  if (company.womenLed) {
    return "Women-led operator with dedicated female guides";
  }
  if (company.femaleGuideStatus === "verified") {
    return "Female guides confirmed via public record";
  }
  if (company.femaleGuideStatus === "company_disclosed") {
    return "Female guides offered on request (company-stated)";
  }
  return "Not published on the company's public site";
}

function formatInclusionStatusLabel(status: InclusionStatus): string {
  switch (status) {
    case "included":
      return "Included";
    case "excluded":
      return "Excluded";
    case "optional_addon":
      return "Optional add-on";
    case "not_documented":
      return "Not documented";
  }
}

export function buildProfilePackages(company: EnrichedCompany): ProfilePackageView[] {
  return company.packages.map((pkg) => {
    const norm = pkg.normalization;
    const addedItems: ProfileAddedItem[] = norm.lineItems
      .filter((item) => item.addedUsd > 0)
      .map((item) => ({
        key: item.key,
        label: item.label,
        statusLabel: formatInclusionStatusLabel(item.status),
        addedUsd: item.addedUsd,
      }));

    const restWord = pkg.acclimatizationDays === 1 ? "rest" : "rest";
    const pacingLabel = norm.wmsAcclimatizationAligned
      ? `Recommended rest days (${pkg.durationDays}d · ${pkg.acclimatizationDays} ${restWord})`
      : `Faster pace (${pkg.durationDays}d · ${pkg.acclimatizationDays} ${restWord})`;

    return {
      id: pkg.id,
      routeSlug: pkg.routeSlug,
      routeName: pkg.routeName,
      packageName: pkg.packageName,
      seasonYear: pkg.seasonYear,
      durationDays: pkg.durationDays,
      acclimatizationDays: pkg.acclimatizationDays,
      pricingBasisLabel: formatPricingBasis(pkg.pricingBasis),
      singleSupplementUsd: pkg.singleSupplementUsd,
      porterRatio: pkg.porterRatio,
      weatherDelayPolicyNote: pkg.weatherDelayPolicyNote,
      advertisedUsd: norm.advertisedPriceUsd,
      addedUsd: Math.max(0, norm.normalizedAllInUsd - norm.advertisedPriceUsd),
      allInUsd: norm.normalizedAllInUsd,
      formulaVersion: norm.formulaVersion,
      saarcSavingsUsd: norm.saarcPermitDiffUsd,
      addedItems,
      pacingAligned: norm.wmsAcclimatizationAligned,
      pacingLabel,
      inclusions: pkg.inclusions,
    };
  });
}

function clampPct(value: number, min: number, max: number): number {
  if (max <= min) return 50;
  const pct = ((value - min) / (max - min)) * 100;
  return Math.max(2, Math.min(98, Math.round(pct * 10) / 10));
}

export function getEbcMarketContext(
  company: EnrichedCompany,
  dataset: LoadedDataset
): EbcMarketContext | null {
  if (!company.primaryEbcPackage) return null;
  const ebcRows = getEbcRows(dataset);
  if (ebcRows.length === 0) return null;

  const benchmarks = getEbcBenchmarks(ebcRows);
  const allPrices = ebcRows.map((r) => r.allInUsd);
  const minUsd = Math.min(...allPrices);
  const maxUsd = Math.max(...allPrices);
  const companyAllInUsd = company.primaryEbcPackage.normalization.normalizedAllInUsd;

  return {
    companyAllInUsd,
    minUsd,
    maxUsd,
    avgLocalUsd: benchmarks.avgLocal,
    avgIntlUsd: benchmarks.avgIntl,
    sampleSize: ebcRows.length,
    markerPct: clampPct(companyAllInUsd, minUsd, maxUsd),
    avgLocalPct: clampPct(benchmarks.avgLocal, minUsd, maxUsd),
    avgIntlPct: clampPct(benchmarks.avgIntl, minUsd, maxUsd),
  };
}

export function getPeerComparisons(
  company: EnrichedCompany,
  dataset: LoadedDataset
): PeerComparisonResult {
  const companyMap = new Map(dataset.companies.map((c) => [c.slug, c]));
  const excludedSlugs = new Set<string>([company.slug]);

  const editorialMatchups: EditorialMatchupLink[] = [];
  for (const m of CURATED_MATCHUPS) {
    const otherSlug = m.slugA === company.slug ? m.slugB : m.slugB === company.slug ? m.slugA : null;
    if (!otherSlug) continue;
    const otherCompany = companyMap.get(otherSlug);
    if (!otherCompany) continue;
    excludedSlugs.add(otherSlug);
    editorialMatchups.push({
      matchupSlug: m.slug,
      title: m.title,
      subtitle: m.subtitle,
      otherCompany,
    });
  }

  const routeSet = new Set(company.routeSlugs);
  const scoredPeers = dataset.companies
    .filter((c) => !excludedSlugs.has(c.slug))
    .map((candidate) => {
      let score = 0;
      if (candidate.operatorRole === company.operatorRole) score += 3;
      if (candidate.budgetTier === company.budgetTier) score += 2;
      if (company.womenLed && candidate.womenLed) score += 3;
      if (
        company.lodgeTier === "true_luxury_lodge" &&
        candidate.lodgeTier === "true_luxury_lodge"
      ) {
        score += 3;
      }
      for (const rs of candidate.routeSlugs) {
        if (routeSet.has(rs)) score += 1;
      }
      if (candidate.packages.length > 0) score += 1;
      return { candidate, score };
    })
    .sort((a, b) => b.score - a.score || a.candidate.brandName.localeCompare(b.candidate.brandName))
    .slice(0, 3)
    .map((entry) => entry.candidate);

  return {
    editorialMatchups,
    peers: scoredPeers,
  };
}

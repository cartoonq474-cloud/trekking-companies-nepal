import type { EnrichedCompany, LoadedDataset } from "./repository";
import { formatUsd } from "@/lib/utils";

export interface RouteRow {
  slug: string;
  name: string;
  area: string;
  maxAltitude: string;
  minDays: number | null;
  maxDays: number | null;
  companyCount: number;
  lowestAllInUsd: number | null;
}

export interface EbcRow {
  slug: string;
  brandName: string;
  isLocal: boolean;
  advertisedUsd: number;
  addedUsd: number;
  allInUsd: number;
  restDays: number;
}

export interface EbcSummary {
  count: number;
  avgAddedUsd: number;
  maxAddedUsd: number;
  localAvgAllInUsd: number;
  intlAvgAllInUsd: number;
  maxAllInUsd: number;
}

export interface StartingPoint {
  need: string;
  company: EnrichedCompany;
  reason: string;
  priceLine: string;
}

const ROUTE_META: Array<{ slug: string; name: string; area: string; maxAltitude: string }> = [
  { slug: "everest-base-camp", name: "Everest Base Camp", area: "Everest (Khumbu)", maxAltitude: "5,364 m" },
  { slug: "annapurna-base-camp", name: "Annapurna Base Camp", area: "Annapurna", maxAltitude: "4,130 m" },
  { slug: "annapurna-circuit", name: "Annapurna Circuit", area: "Annapurna, over Thorong La", maxAltitude: "5,416 m" },
  { slug: "manaslu-circuit", name: "Manaslu Circuit", area: "Manaslu (restricted area)", maxAltitude: "5,106 m" },
  { slug: "langtang-valley", name: "Langtang Valley", area: "Langtang", maxAltitude: "4,984 m" },
  { slug: "upper-mustang", name: "Upper Mustang", area: "Mustang (restricted area)", maxAltitude: "4,230 m" },
  { slug: "kanchenjunga", name: "Kanchenjunga", area: "Far East (restricted area)", maxAltitude: "5,143 m" },
];

const ROUTE_NAME_MAP = Object.fromEntries(ROUTE_META.map((r) => [r.slug, r.name]));

export function getRouteRows(dataset: LoadedDataset): RouteRow[] {
  return ROUTE_META.map((meta) => {
    const companyCount = dataset.companies.filter((c) => c.routeSlugs.includes(meta.slug)).length;
    const pkgs = dataset.companies.flatMap((c) =>
      c.packages.filter((p) => p.routeSlug === meta.slug)
    );
    const durations = pkgs.map((p) => p.durationDays);
    const allIns = pkgs.map((p) => p.normalization.normalizedAllInUsd);

    return {
      ...meta,
      minDays: durations.length > 0 ? Math.min(...durations) : null,
      maxDays: durations.length > 0 ? Math.max(...durations) : null,
      companyCount,
      lowestAllInUsd: allIns.length > 0 ? Math.min(...allIns) : null,
    };
  });
}

export function getEbcRows(dataset: LoadedDataset): EbcRow[] {
  return dataset.companies
    .filter((c) => c.primaryEbcPackage !== null)
    .map((c) => {
      const pkg = c.primaryEbcPackage!;
      const advertisedUsd = pkg.advertisedPriceUsd;
      const allInUsd = pkg.normalization.normalizedAllInUsd;
      return {
        slug: c.slug,
        brandName: c.brandName,
        isLocal: c.operatorRole === "direct_nepal_operator",
        advertisedUsd,
        addedUsd: Math.max(0, allInUsd - advertisedUsd),
        allInUsd,
        restDays: pkg.acclimatizationDays,
      };
    })
    .sort((a, b) => a.allInUsd - b.allInUsd || a.brandName.localeCompare(b.brandName));
}

export interface HomepageKpis {
  companies: number;
  pricedPackages: number;
  registers: number;
}

export interface EbcBenchmarks {
  lowestLocal: number;
  avgLocal: number;
  avgIntl: number;
  intlPremium: number;
}

export function getKpis(dataset: LoadedDataset): HomepageKpis {
  return {
    companies: dataset.companies.length,
    pricedPackages: dataset.companies.reduce((sum, c) => sum + c.packages.length, 0),
    registers: dataset.authorities.length,
  };
}

export function getEbcBenchmarks(rows: EbcRow[]): EbcBenchmarks {
  const avg = (nums: number[]) =>
    nums.length > 0 ? Math.round(nums.reduce((sum, n) => sum + n, 0) / nums.length) : 0;

  const localPrices = rows.filter((r) => r.isLocal).map((r) => r.allInUsd);
  const intlPrices = rows.filter((r) => !r.isLocal).map((r) => r.allInUsd);

  const lowestLocal = localPrices.length > 0 ? Math.round(Math.min(...localPrices)) : 0;
  const avgLocal = avg(localPrices);
  const avgIntl = avg(intlPrices);

  return {
    lowestLocal,
    avgLocal,
    avgIntl,
    intlPremium: Math.round(avgIntl - avgLocal),
  };
}

export function getEbcSummary(rows: EbcRow[]): EbcSummary {
  const avg = (nums: number[]) =>
    nums.length > 0 ? Math.round(nums.reduce((sum, n) => sum + n, 0) / nums.length) : 0;

  const localRows = rows.filter((r) => r.isLocal);
  const intlRows = rows.filter((r) => !r.isLocal);

  return {
    count: rows.length,
    avgAddedUsd: avg(rows.map((r) => r.addedUsd)),
    maxAddedUsd: rows.length > 0 ? Math.max(...rows.map((r) => r.addedUsd)) : 0,
    localAvgAllInUsd: avg(localRows.map((r) => r.allInUsd)),
    intlAvgAllInUsd: avg(intlRows.map((r) => r.allInUsd)),
    maxAllInUsd: rows.length > 0 ? Math.max(...rows.map((r) => r.allInUsd)) : 0,
  };
}

function buildPriceLine(company: EnrichedCompany): string {
  if (company.primaryEbcPackage) {
    return `Everest Base Camp: about ${formatUsd(company.primaryEbcPackage.normalization.normalizedAllInUsd)} all-in`;
  }
  const firstPkg = company.packages[0];
  if (firstPkg) {
    const label = ROUTE_NAME_MAP[firstPkg.routeSlug] ?? firstPkg.routeName;
    return `${label}: about ${formatUsd(firstPkg.normalization.normalizedAllInUsd)} all-in`;
  }
  return "Prices on request";
}

function cleanSentence(text: string): string {
  return text.trim().replace(/\s+/g, " ");
}

export function getStartingPoints(dataset: LoadedDataset): StartingPoint[] {
  const picked = new Set<string>();
  const out: StartingPoint[] = [];

  const available = () => dataset.companies.filter((c) => !picked.has(c.slug));

  const addPick = (need: string, company: EnrichedCompany | undefined, reason: string) => {
    if (!company || picked.has(company.slug)) return;
    picked.add(company.slug);
    out.push({
      need,
      company,
      reason: cleanSentence(reason),
      priceLine: buildPriceLine(company),
    });
  };

  // 1. Lowest realistic price for EBC from a Nepal company (with recommended rest days)
  const lowestLocalEbc = available()
    .filter(
      (c) =>
        c.operatorRole === "direct_nepal_operator" &&
        c.primaryEbcPackage !== null &&
        c.primaryEbcPackage.normalization.wmsAcclimatizationAligned
    )
    .sort(
      (a, b) =>
        a.primaryEbcPackage!.normalization.normalizedAllInUsd -
          b.primaryEbcPackage!.normalization.normalizedAllInUsd ||
        a.brandName.localeCompare(b.brandName)
    )[0];

  if (lowestLocalEbc?.primaryEbcPackage) {
    const pkg = lowestLocalEbc.primaryEbcPackage;
    const restText = pkg.acclimatizationDays === 1 ? "1 rest day" : `${pkg.acclimatizationDays} rest days`;
    addPick(
      "Lowest realistic price for Everest Base Camp from a Nepal company",
      lowestLocalEbc,
      `Advertises ${formatUsd(pkg.advertisedPriceUsd)}. Our all-in estimate is about ${formatUsd(pkg.normalization.normalizedAllInUsd)}, with ${restText} built in.`
    );
  }

  // 2. Longest-running Nepal company we looked at
  const oldestLocal = available()
    .filter((c) => c.operatorRole === "direct_nepal_operator" && c.foundedYear !== null)
    .sort(
      (a, b) =>
        (a.foundedYear ?? 9999) - (b.foundedYear ?? 9999) ||
        a.brandName.localeCompare(b.brandName)
    )[0];

  if (oldestLocal) {
    addPick(
      "The longest-running Nepal company we looked at",
      oldestLocal,
      `Founded in ${oldestLocal.foundedYear}. ${oldestLocal.strengths[0] ?? oldestLocal.editorialSummary}`
    );
  }

  // 3. Women-led, based in Pokhara (TAAN verified)
  const womenPokhara = available()
    .filter(
      (c) =>
        c.womenLed &&
        c.hqCity === "Pokhara" &&
        c.credentials.some(
          (cr) =>
            (cr.authorityId === "taan" || cr.authorityId === "taan-pokhara") &&
            cr.epistemicState === "verified"
        )
    )
    .sort(
      (a, b) =>
        (a.foundedYear ?? 9999) - (b.foundedYear ?? 9999) ||
        a.brandName.localeCompare(b.brandName)
    )[0];

  if (womenPokhara) {
    addPick(
      "Women-led, based in Pokhara",
      womenPokhara,
      womenPokhara.strengths[0] ?? womenPokhara.editorialSummary
    );
  }

  // 4. Booking from the UK and want your money protected
  const ukProtected = available()
    .filter(
      (c) =>
        c.operatorRole !== "direct_nepal_operator" &&
        c.credentials.some((cr) => cr.authorityId === "uk-atol" && cr.regNumber !== null)
    )
    .sort((a, b) => {
      const aHasEbc = a.primaryEbcPackage !== null ? 0 : 1;
      const bHasEbc = b.primaryEbcPackage !== null ? 0 : 1;
      if (aHasEbc !== bHasEbc) return aHasEbc - bHasEbc;
      if (aHasEbc === 0) {
        return (
          a.primaryEbcPackage!.normalization.normalizedAllInUsd -
          b.primaryEbcPackage!.normalization.normalizedAllInUsd
        );
      }
      return (a.foundedYear ?? 9999) - (b.foundedYear ?? 9999);
    })[0];

  if (ukProtected) {
    const atolReg = ukProtected.credentials.find(
      (cr) => cr.authorityId === "uk-atol" && cr.regNumber
    )?.regNumber;
    const abtaReg = ukProtected.credentials.find(
      (cr) => cr.authorityId === "abta" && cr.regNumber
    )?.regNumber;
    const firstStrength = ukProtected.strengths[0] ?? "";
    const extra = /atol/i.test(firstStrength) ? "" : ` ${firstStrength}`;
    const abtaPart = abtaReg ? ` and ${abtaReg}` : "";
    addPick(
      "Booking from the UK and want your money protected",
      ukProtected,
      `Publishes ${atolReg}${abtaPart}.${extra}`
    );
  }

  // 5. Proper lodges rather than basic teahouses
  const luxuryLodge = available()
    .filter((c) => c.lodgeTier === "true_luxury_lodge")
    .sort((a, b) => {
      const aLocal = a.operatorRole === "direct_nepal_operator" ? 0 : 1;
      const bLocal = b.operatorRole === "direct_nepal_operator" ? 0 : 1;
      if (aLocal !== bLocal) return aLocal - bLocal;
      return (a.foundedYear ?? 9999) - (b.foundedYear ?? 9999) || a.brandName.localeCompare(b.brandName);
    })[0];

  if (luxuryLodge) {
    addPick(
      "Proper lodges rather than basic teahouses",
      luxuryLodge,
      luxuryLodge.strengths[0] ?? luxuryLodge.editorialSummary
    );
  }

  // 6. Clearest published prices
  const clearestPrices = available()
    .filter((c) => c.pricingTransparency === "published_itemized")
    .sort((a, b) => {
      if (b.packages.length !== a.packages.length) return b.packages.length - a.packages.length;
      const aPrice = a.primaryEbcPackage?.normalization.normalizedAllInUsd ?? Number.MAX_SAFE_INTEGER;
      const bPrice = b.primaryEbcPackage?.normalization.normalizedAllInUsd ?? Number.MAX_SAFE_INTEGER;
      return aPrice - bPrice || a.brandName.localeCompare(b.brandName);
    })[0];

  if (clearestPrices) {
    addPick(
      "Clearest published prices",
      clearestPrices,
      clearestPrices.strengths[0] ?? clearestPrices.editorialSummary
    );
  }

  return out;
}

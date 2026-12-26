import type { BenchmarkPackageRecord, InclusionStatus } from "@/lib/validation/schemas";
import {
  ALLOWANCE_FORMULA_VERSION,
  ROUTE_ALLOWANCES_2027,
  type RouteAllowanceTable,
} from "./allowances";

export interface NormalizationLineItem {
  key: string;
  label: string;
  status: InclusionStatus;
  addedUsd: number;
  note: string;
}

export interface NormalizationResult {
  formulaVersion: string;
  advertisedPriceUsd: number;
  addedMandatoryAllowanceUsd: number;
  estimatedTrailExtrasAndTipsUsd: number;
  normalizedAllInUsd: number;
  gapUsd: number;
  lineItems: NormalizationLineItem[];
  wmsAcclimatizationAligned: boolean;
  wmsAssessmentLabel: string;
  saarcPermitDiffUsd: number;
}

function shouldAddAllowance(status: InclusionStatus): boolean {
  return status !== "included";
}

export function calculateNormalizedAllIn(
  pkg: Pick<
    BenchmarkPackageRecord,
    "routeSlug" | "advertisedPriceUsd" | "durationDays" | "acclimatizationDays" | "inclusions"
  >,
  overrideAllowance?: RouteAllowanceTable
): NormalizationResult {
  const allowance = overrideAllowance ?? ROUTE_ALLOWANCES_2027[pkg.routeSlug];
  if (!allowance) {
    throw new Error(`No normalization allowance table configured for route: ${pkg.routeSlug}`);
  }

  const trailDays = Math.max(1, pkg.durationDays - allowance.trailDaysOffset);
  const inc = pkg.inclusions;
  const lineItems: NormalizationLineItem[] = [];

  const pushItem = (
    key: keyof typeof inc,
    label: string,
    amountIfMissing: number,
    isExtrasOrTips = false
  ) => {
    const status = inc[key];
    const addedUsd = amountIfMissing > 0 && shouldAddAllowance(status) ? amountIfMissing : 0;
    const note =
      status === "included"
        ? "Included in advertised price"
        : addedUsd === 0
          ? "No standard add-on for this route"
          : status === "not_documented"
            ? `Not documented — added ${allowance.routeSlug} baseline`
            : status === "optional_addon"
              ? `Optional add-on — added ${allowance.routeSlug} baseline`
              : "Excluded — added route baseline";

    lineItems.push({ key, label, status, addedUsd, note });
    return { addedUsd, isExtrasOrTips };
  };

  let addedMandatory = 0;
  let addedExtrasAndTips = 0;

  const mandatorySpecs: Array<[keyof typeof inc, string, number]> = [
    ["domestic_flights", "Domestic flights (round-trip)", allowance.domesticFlightUsd],
    ["ramechhap_transfer", "Ramechhap / Manthali road transfer", allowance.ramechhapTransferUsd],
    ["permits", "Park / Conservation / RAP permits", allowance.intlPermitUsd],
    [
      "trail_meals",
      `Trail meals (${trailDays} days × $${allowance.dailyTrailMealsUsd})`,
      trailDays * allowance.dailyTrailMealsUsd,
    ],
    ["kathmandu_hotel", "Pre/post-trek city hotel nights", allowance.cityHotelAllowanceUsd],
    ["airport_transfers", "Airport transfers", allowance.airportTransfersUsd],
    ["licensed_guide", "Licensed trekking guide", allowance.guidePerPersonAllowanceUsd],
    ["porter_support", "Porter support", allowance.porterPerPersonAllowanceUsd],
  ];

  for (const [key, label, amount] of mandatorySpecs) {
    addedMandatory += pushItem(key, label, amount).addedUsd;
  }

  addedExtrasAndTips += pushItem(
    "trail_extras",
    "Trail extras (showers, Wi-Fi, charging)",
    allowance.trailExtrasEstimateUsd,
    true
  ).addedUsd;

  addedExtrasAndTips += pushItem(
    "customary_tips",
    "Customary guide & porter tips",
    allowance.customaryTipsEstimateUsd,
    true
  ).addedUsd;

  const totalAdded = addedMandatory + addedExtrasAndTips;
  const normalizedAllInUsd = pkg.advertisedPriceUsd + totalAdded;

  const wmsAligned =
    pkg.durationDays >= allowance.wmsMinDays && pkg.acclimatizationDays >= allowance.wmsMinRestDays;

  const wmsAssessmentLabel = wmsAligned
    ? `WMS-Aligned (${pkg.durationDays}d / ${pkg.acclimatizationDays} rest)`
    : `Aggressive Pacing (below ${allowance.wmsMinDays}d / ${allowance.wmsMinRestDays} rest norm)`;

  return {
    formulaVersion: ALLOWANCE_FORMULA_VERSION,
    advertisedPriceUsd: pkg.advertisedPriceUsd,
    addedMandatoryAllowanceUsd: addedMandatory,
    estimatedTrailExtrasAndTipsUsd: addedExtrasAndTips,
    normalizedAllInUsd,
    gapUsd: totalAdded,
    lineItems,
    wmsAcclimatizationAligned: wmsAligned,
    wmsAssessmentLabel,
    saarcPermitDiffUsd: Math.max(0, allowance.intlPermitUsd - allowance.saarcPermitUsd),
  };
}

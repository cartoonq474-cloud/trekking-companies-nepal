import { describe, expect, it } from "vitest";
import { calculateNormalizedAllIn } from "../calculateAllIn";
import type { InclusionMatrix } from "@/lib/validation/schemas";

const FULL_INCLUDED: InclusionMatrix = {
  domestic_flights: "included",
  ramechhap_transfer: "included",
  weather_delay_coverage: "included",
  permits: "included",
  trail_meals: "included",
  kathmandu_hotel: "included",
  airport_transfers: "included",
  licensed_guide: "included",
  porter_support: "included",
  staff_insurance: "included",
  gear_loan: "included",
  drinking_water: "included",
  trail_extras: "included",
  customary_tips: "included",
};

describe("TCN True All-In Price Normalization Engine", () => {
  it("adds zero dollars when all mandatory items, trail extras, and tips are included", () => {
    const res = calculateNormalizedAllIn({
      routeSlug: "everest-base-camp",
      advertisedPriceUsd: 3500,
      durationDays: 14,
      acclimatizationDays: 2,
      inclusions: FULL_INCLUDED,
    });

    expect(res.addedMandatoryAllowanceUsd).toBe(0);
    expect(res.estimatedTrailExtrasAndTipsUsd).toBe(0);
    expect(res.normalizedAllInUsd).toBe(3500);
    expect(res.gapUsd).toBe(0);
    expect(res.wmsAcclimatizationAligned).toBe(true);
  });

  it("exposes hidden costs when budget EBC package excludes Ramechhap, trail meals, extras, and tips", () => {
    const res = calculateNormalizedAllIn({
      routeSlug: "everest-base-camp",
      advertisedPriceUsd: 1180,
      durationDays: 14,
      acclimatizationDays: 2,
      inclusions: {
        ...FULL_INCLUDED,
        ramechhap_transfer: "excluded", // +$70
        trail_meals: "excluded", // 12 * $32 = +$384
        trail_extras: "excluded", // +$220
        customary_tips: "excluded", // +$160
      },
    });

    expect(res.addedMandatoryAllowanceUsd).toBe(454);
    expect(res.estimatedTrailExtrasAndTipsUsd).toBe(380);
    expect(res.normalizedAllInUsd).toBe(1180 + 454 + 380);
    expect(res.formulaVersion).toBe("2027-v1");
  });

  it("flags aggressive acclimatization below WMS benchmark neutrally", () => {
    const res = calculateNormalizedAllIn({
      routeSlug: "everest-base-camp",
      advertisedPriceUsd: 1100,
      durationDays: 10,
      acclimatizationDays: 0,
      inclusions: FULL_INCLUDED,
    });

    expect(res.wmsAcclimatizationAligned).toBe(false);
    expect(res.wmsAssessmentLabel).toContain("Aggressive Pacing");
  });

  it("treats not_documented mandatory lines conservatively by adding route allowance", () => {
    const res = calculateNormalizedAllIn({
      routeSlug: "manaslu-circuit",
      advertisedPriceUsd: 1200,
      durationDays: 15,
      acclimatizationDays: 1,
      inclusions: {
        ...FULL_INCLUDED,
        permits: "not_documented", // +$140
      },
    });

    expect(res.addedMandatoryAllowanceUsd).toBe(140);
    expect(res.wmsAcclimatizationAligned).toBe(true);
    expect(res.saarcPermitDiffUsd).toBe(30);
  });

  it("calculates Upper Mustang and Kanchenjunga restricted-area allowances accurately", () => {
    const mustang = calculateNormalizedAllIn({
      routeSlug: "upper-mustang",
      advertisedPriceUsd: 1950,
      durationDays: 14,
      acclimatizationDays: 1,
      inclusions: {
        ...FULL_INCLUDED,
        domestic_flights: "not_documented", // +$380
        permits: "excluded", // +$525
      },
    });
    expect(mustang.addedMandatoryAllowanceUsd).toBe(905);
    expect(mustang.wmsAcclimatizationAligned).toBe(true);
    expect(mustang.normalizedAllInUsd).toBe(2855);

    const kanchenjunga = calculateNormalizedAllIn({
      routeSlug: "kanchenjunga",
      advertisedPriceUsd: 2290,
      durationDays: 21,
      acclimatizationDays: 2,
      inclusions: {
        ...FULL_INCLUDED,
        permits: "not_documented", // +$80
        trail_extras: "excluded", // +$230
        customary_tips: "excluded", // +$210
      },
    });
    expect(kanchenjunga.addedMandatoryAllowanceUsd).toBe(80);
    expect(kanchenjunga.estimatedTrailExtrasAndTipsUsd).toBe(440);
    expect(kanchenjunga.wmsAcclimatizationAligned).toBe(true);
    expect(kanchenjunga.normalizedAllInUsd).toBe(2810);
  });
});

import { describe, expect, it } from "vitest";
import { loadDataset } from "../repository";
import {
  COMPARISON_GROUPS,
  COMPARISON_ROWS,
  getLowestPricedSlug,
  toComparisonItem,
} from "../comparison";

describe("Comparison view-model & row specs", () => {
  const dataset = loadDataset();
  const bySlug = new Map(dataset.companies.map((c) => [c.slug, c]));

  it("formats plain-English fields with zero underscores for priced and quote-only companies", () => {
    const nht = toComparisonItem(bySlug.get("nepal-hiking-team")!);
    const gAdv = toComparisonItem(bySlug.get("g-adventures")!);
    const threeSisters = toComparisonItem(bySlug.get("3-sisters-adventure-trekking")!);
    const mallaSisters = toComparisonItem(bySlug.get("malla-sisters")!);

    for (const item of [nht, gAdv, threeSisters, mallaSisters]) {
      expect(item.roleLabel).not.toContain("_");
      expect(item.lodgeLabel).not.toContain("_");
      expect(item.budgetLabel).not.toContain("_");
      expect(item.pricingLabel).not.toContain("_");
      expect(item.hqLabel).not.toContain(", NP");
      expect(item.officeLabel).not.toContain("_");
      expect(item.registryLabel).not.toContain("_");
      expect(item.ebcRamechhap).not.toContain("_");
      expect(item.ebcMeals).not.toContain("_");
      expect(item.ebcDrinkingWater).not.toContain("_");
      expect(item.ebcWeatherDelay).not.toContain("_");
      expect(item.staffInsurance).not.toContain("_");
      expect(item.rescuePolicy).not.toContain("_");
    }

    expect(nht.allInEbcUsd).not.toBeNull();
    expect(gAdv.allInEbcUsd).not.toBeNull();
    expect(threeSisters.allInEbcUsd).toBeNull();
    expect(mallaSisters.allInEbcUsd).toBeNull();
  });

  it("returns non-empty values for every row across all 4 comparison groups", () => {
    const presentGroups = Array.from(new Set(COMPARISON_ROWS.map((r) => r.group)));
    expect(presentGroups).toEqual(COMPARISON_GROUPS);
    expect(COMPARISON_GROUPS).toHaveLength(4);

    for (const slug of ["nepal-hiking-team", "g-adventures", "3-sisters-adventure-trekking"]) {
      const item = toComparisonItem(bySlug.get(slug)!);
      for (const row of COMPARISON_ROWS) {
        const val = row.getValue(item);
        expect(typeof val).toBe("string");
        expect(val.trim().length, `Empty value for ${slug} / ${row.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("getLowestPricedSlug identifies the strict lowest EBC price and returns null when <2 priced or tied", () => {
    const nht = toComparisonItem(bySlug.get("nepal-hiking-team")!);
    const gAdv = toComparisonItem(bySlug.get("g-adventures")!);
    const threeSisters = toComparisonItem(bySlug.get("3-sisters-adventure-trekking")!);
    const mallaSisters = toComparisonItem(bySlug.get("malla-sisters")!);

    expect(getLowestPricedSlug([nht, gAdv])).toBe("nepal-hiking-team");
    expect(getLowestPricedSlug([threeSisters, mallaSisters])).toBeNull();
    expect(getLowestPricedSlug([nht, threeSisters])).toBeNull();
    expect(getLowestPricedSlug([nht])).toBeNull();

    const tiedClone = { ...nht, slug: "tied-clone" };
    expect(getLowestPricedSlug([nht, tiedClone])).toBeNull();
  });
});

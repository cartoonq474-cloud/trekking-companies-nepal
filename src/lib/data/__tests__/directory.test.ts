import { describe, expect, it } from "vitest";
import { loadDataset } from "../repository";
import {
  buildDirectoryData,
  DEFAULT_DIRECTORY_FILTERS,
  filterDirectoryCompanies,
} from "../directory";

describe("Directory view-model & filtering helpers", () => {
  const dataset = loadDataset();
  const { items, routeCounts, stats } = buildDirectoryData(dataset);

  it("buildDirectoryData returns all companies, 5 route counts, and accurate stats", () => {
    expect(items).toHaveLength(dataset.companies.length);
    expect(items.length).toBeGreaterThanOrEqual(100);
    expect(routeCounts).toHaveLength(5);
    for (const rc of routeCounts) {
      expect(rc.count).toBeGreaterThan(0);
    }
    expect(stats.total).toBe(items.length);
    expect(stats.localCount).toBeGreaterThan(0);
    expect(stats.pricedCount).toBeGreaterThan(0);
    expect(stats.taanVerifiedCount).toBeGreaterThan(0);
  });

  it("filters cleanly by route, all 3 operator roles, pricing, and capability flags", () => {
    const manaslu = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      route: "manaslu-circuit",
    });
    expect(manaslu.length).toBeGreaterThan(0);
    expect(manaslu.every((c) => c.routeSlugs.includes("manaslu-circuit"))).toBe(true);

    for (const role of ["direct_nepal_operator", "intl_own_nepal_ops", "intl_reseller_dmc"]) {
      const subset = filterDirectoryCompanies(items, { ...DEFAULT_DIRECTORY_FILTERS, role });
      expect(subset.every((c) => c.operatorRole === role)).toBe(true);
      expect(subset.length).toBeGreaterThanOrEqual(
        role === "intl_own_nepal_ops" ? 0 : 1
      );
    }

    const priced = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      pricing: "priced",
    });
    const quoteOnly = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      pricing: "quote_only",
    });
    expect(priced.length + quoteOnly.length).toBe(items.length);
    expect(priced.every((c) => c.allInUsd !== null)).toBe(true);
    expect(quoteOnly.every((c) => c.allInUsd === null)).toBe(true);

    const taan = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      taanVerified: true,
    });
    expect(taan.length).toBe(stats.taanVerifiedCount);
    expect(taan.every((c) => c.taanVerified)).toBe(true);

    const women = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      womenOnly: true,
    });
    expect(women.length).toBeGreaterThan(0);
    expect(women.every((c) => c.femaleGuideAvailable)).toBe(true);

    const luxury = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      luxuryLodge: true,
    });
    expect(luxury.length).toBeGreaterThan(0);
    expect(luxury.every((c) => c.lodgeTier === "true_luxury_lodge")).toBe(true);

    const priv = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      privateOnly: true,
    });
    expect(priv.length).toBeGreaterThan(0);
    expect(priv.every((c) => c.privateAvailable)).toBe(true);
  });

  it("sorts cleanly by price_asc, founded_asc, and name_asc", () => {
    const byPrice = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      sort: "price_asc",
    });
    const firstNullIdx = byPrice.findIndex((c) => c.allInUsd === null);
    if (firstNullIdx !== -1) {
      expect(byPrice.slice(firstNullIdx).every((c) => c.allInUsd === null)).toBe(true);
    }
    const pricedSlice = firstNullIdx === -1 ? byPrice : byPrice.slice(0, firstNullIdx);
    for (let i = 1; i < pricedSlice.length; i++) {
      expect(pricedSlice[i].allInUsd!).toBeGreaterThanOrEqual(pricedSlice[i - 1].allInUsd!);
    }

    const byFounded = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      sort: "founded_asc",
    });
    expect(byFounded[0].foundedYear).not.toBeNull();
    const firstMissingYear = byFounded.findIndex((c) => c.foundedYear === null);
    const datedSlice = firstMissingYear === -1 ? byFounded : byFounded.slice(0, firstMissingYear);
    for (let i = 1; i < datedSlice.length; i++) {
      expect(datedSlice[i].foundedYear!).toBeGreaterThanOrEqual(datedSlice[i - 1].foundedYear!);
    }

    const byName = filterDirectoryCompanies(items, {
      ...DEFAULT_DIRECTORY_FILTERS,
      sort: "name_asc",
    });
    for (let i = 1; i < byName.length; i++) {
      expect(byName[i].brandName.localeCompare(byName[i - 1].brandName)).toBeGreaterThanOrEqual(0);
    }
  });
});

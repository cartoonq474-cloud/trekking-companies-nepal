import { describe, expect, it } from "vitest";
import { loadDataset } from "../repository";
import {
  getEbcBenchmarks,
  getEbcRows,
  getEbcSummary,
  getKpis,
  getRouteRows,
  getStartingPoints,
} from "../homepage";

describe("Homepage editorial helpers", () => {
  const dataset = loadDataset();

  it("getRouteRows returns 7 routes with positive company counts", () => {
    const routes = getRouteRows(dataset);
    expect(routes).toHaveLength(7);
    for (const r of routes) {
      expect(r.companyCount).toBeGreaterThan(0);
    }
  });

  it("getEbcRows sorts ascending by all-in estimate with non-negative added cost", () => {
    const rows = getEbcRows(dataset);
    expect(rows.length).toBeGreaterThan(0);
    for (let i = 0; i < rows.length; i++) {
      expect(rows[i].addedUsd).toBeGreaterThanOrEqual(0);
      if (i > 0) {
        expect(rows[i].allInUsd).toBeGreaterThanOrEqual(rows[i - 1].allInUsd);
      }
    }
    const summary = getEbcSummary(rows);
    expect(summary.count).toBe(rows.length);
    expect(summary.maxAllInUsd).toBeGreaterThanOrEqual(summary.avgAddedUsd);
  });

  it("getStartingPoints returns 6 distinct real companies from the dataset", () => {
    const validSlugs = new Set(dataset.companies.map((c) => c.slug));
    const picks = getStartingPoints(dataset);
    expect(picks).toHaveLength(6);

    const seen = new Set<string>();
    for (const pick of picks) {
      expect(validSlugs.has(pick.company.slug)).toBe(true);
      expect(seen.has(pick.company.slug)).toBe(false);
      seen.add(pick.company.slug);
      expect(pick.reason.length).toBeGreaterThan(10);
      expect(pick.priceLine.length).toBeGreaterThan(5);
    }
  });

  it("getKpis returns positive counts for companies, packages and registers", () => {
    const kpis = getKpis(dataset);
    expect(kpis.companies).toBe(dataset.companies.length);
    expect(kpis.pricedPackages).toBeGreaterThan(0);
    expect(kpis.registers).toBe(dataset.authorities.length);
  });

  it("getEbcBenchmarks computes positive international premium and ordered local prices", () => {
    const rows = getEbcRows(dataset);
    const benchmarks = getEbcBenchmarks(rows);
    expect(benchmarks.lowestLocal).toBeGreaterThan(0);
    expect(benchmarks.lowestLocal).toBeLessThanOrEqual(benchmarks.avgLocal);
    expect(benchmarks.intlPremium).toBeGreaterThan(0);
  });
});

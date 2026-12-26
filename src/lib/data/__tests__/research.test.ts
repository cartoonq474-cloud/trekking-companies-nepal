import { describe, expect, it } from "vitest";
import { loadDataset } from "../repository";
import {
  buildOpenDatasetExports,
  computeMultiRoutePriceStats,
  computeOperatorCensusStats,
  computeTransparencyStats,
  escapeCsvCell,
  RESEARCH_STUDIES,
  toCsv,
} from "../research";

describe("Research analytics & open dataset exports", () => {
  const dataset = loadDataset();

  it("defines 5 unique research study slugs", () => {
    const slugs = RESEARCH_STUDIES.map((s) => s.slug);
    expect(slugs).toHaveLength(5);
    expect(new Set(slugs).size).toBe(5);
  });

  it("computes multi-route non-EBC pricing stats across all 4 routes", () => {
    const stats = computeMultiRoutePriceStats(dataset);
    expect(stats.routeCount).toBe(4);
    expect(stats.totalPackages).toBeGreaterThanOrEqual(80);
    for (const bucket of stats.buckets) {
      expect(bucket.sampleSize).toBeGreaterThan(0);
      expect(bucket.minAllInUsd).toBeLessThanOrEqual(bucket.maxAllInUsd);
      expect(bucket.avgAllInUsd).toBeGreaterThanOrEqual(bucket.avgAdvertisedUsd);
      // Verify ascending sort order by all-in cost
      for (let i = 1; i < bucket.rows.length; i++) {
        expect(bucket.rows[i].pkg.normalization.normalizedAllInUsd).toBeGreaterThanOrEqual(
          bucket.rows[i - 1].pkg.normalization.normalizedAllInUsd
        );
      }
    }
    expect(stats.inversionCount).toBeGreaterThan(0);
    expect(stats.bestInversion).not.toBeNull();
  });

  it("computes bounded transparency percentages reflecting official registry upgrades", () => {
    const stats = computeTransparencyStats(dataset);
    expect(stats.totalOperators).toBe(dataset.companies.length);
    expect(stats.localOperators + stats.intlOperators).toBe(stats.totalOperators);
    expect(stats.taanVerifiedCount).toBeGreaterThanOrEqual(50);
    expect(stats.taanVerifiedPct).toBeGreaterThanOrEqual(50);
    for (const m of [...stats.operatorMetrics, ...stats.packageMetrics]) {
      expect(m.overallPct).toBeGreaterThanOrEqual(0);
      expect(m.overallPct).toBeLessThanOrEqual(100);
      expect(m.localPct).toBeGreaterThanOrEqual(0);
      expect(m.localPct).toBeLessThanOrEqual(100);
      expect(m.intlPct).toBeGreaterThanOrEqual(0);
      expect(m.intlPct).toBeLessThanOrEqual(100);
      expect(m.overallCount).toBe(m.localCount + m.intlCount);
    }
  });

  it("computes consistent operator census distributions", () => {
    const census = computeOperatorCensusStats(dataset);
    expect(census.totalOperators).toBe(dataset.companies.length);
    expect(census.geographyRows.reduce((s, r) => s + r.count, 0)).toBe(census.totalOperators);
    expect(census.roleRows.reduce((s, r) => s + r.count, 0)).toBe(census.totalOperators);
    expect(census.foundingRows.reduce((s, r) => s + r.count, 0)).toBe(census.totalOperators);
    expect(census.budgetRows.reduce((s, r) => s + r.count, 0)).toBe(census.totalOperators);
    expect(census.lodgeRows.reduce((s, r) => s + r.count, 0)).toBe(census.totalOperators);
    expect(census.routeRows).toHaveLength(5);
    expect(census.totalPackages).toBeGreaterThanOrEqual(116);
  });

  it("exports valid RFC 4180 CSV and JSON datasets matching live counts", () => {
    expect(escapeCsvCell('Hello, "World"')).toBe('"Hello, ""World"""');
    expect(escapeCsvCell(null)).toBe("");

    const { operators, packages } = buildOpenDatasetExports(dataset);
    expect(operators).toHaveLength(dataset.companies.length);
    expect(packages.length).toBeGreaterThanOrEqual(116);

    const opsCsv = toCsv(operators);
    expect(opsCsv.trim().split("\n").length).toBe(operators.length + 1);
    expect(opsCsv).not.toContain("undefined");
    expect(opsCsv).not.toContain("NaN");

    const pkgCsv = toCsv(packages);
    expect(pkgCsv.startsWith("package_id,company_slug,")).toBe(true);
    expect(pkgCsv).not.toContain("NaN");
  });
});

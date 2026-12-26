import { describe, expect, it } from "vitest";
import { loadDataset } from "../repository";
import { BEST_HUBS, getBestHubBySlug } from "../hubs";
import { buildBestHubView } from "../bestHub";

describe("Best recommendation hub helpers", () => {
  const dataset = loadDataset();

  it("builds valid views for all 15 hubs with plain-English qualifying criteria", () => {
    expect(BEST_HUBS).toHaveLength(15);

    for (const hub of BEST_HUBS) {
      const view = buildBestHubView(hub, dataset);
      expect(view.rows.length).toBeGreaterThan(0);
      expect(view.stats.count).toBe(view.rows.length);
      expect(view.stats.totalChecked).toBe(dataset.companies.length);
      expect(view.stats.localCount).toBeLessThanOrEqual(view.stats.count);
      expect(view.stats.pricedCount).toBeLessThanOrEqual(view.stats.count);
      expect(view.relatedHubs.length).toBeGreaterThan(0);
      expect(view.relatedHubs.some((r) => r.slug === hub.slug)).toBe(false);

      for (const criterion of hub.qualifyingCriteria) {
        expect(criterion).not.toContain("_");
      }
    }
  });

  it("sorts Everest Base Camp priced operators ascending before quote-only operators", () => {
    const ebcHub = getBestHubBySlug("everest-base-camp")!;
    const view = buildBestHubView(ebcHub, dataset);

    expect(view.routeMeta).not.toBeNull();
    expect(view.stats.pricedCount).toBeGreaterThan(0);
    expect(view.stats.minAllInUsd).not.toBeNull();
    expect(view.stats.maxAllInUsd).not.toBeNull();
    expect(view.stats.minAllInUsd!).toBeLessThanOrEqual(view.stats.maxAllInUsd!);

    const firstNullIdx = view.rows.findIndex((r) => r.allInUsd === null);
    const pricedSlice = firstNullIdx === -1 ? view.rows : view.rows.slice(0, firstNullIdx);
    for (let i = 1; i < pricedSlice.length; i++) {
      expect(pricedSlice[i].allInUsd!).toBeGreaterThanOrEqual(pricedSlice[i - 1].allInUsd!);
    }
    if (firstNullIdx !== -1) {
      expect(view.rows.slice(firstNullIdx).every((r) => r.allInUsd === null)).toBe(true);
    }
  });

  it("handles restricted-area Manaslu and non-route Women Travelers hubs accurately", () => {
    const manaslu = buildBestHubView(getBestHubBySlug("manaslu-circuit")!, dataset);
    expect(manaslu.routeMeta?.restrictedArea).toBe(true);
    expect(manaslu.stats.count).toBeGreaterThan(0);

    const mustang = buildBestHubView(getBestHubBySlug("upper-mustang")!, dataset);
    expect(mustang.routeMeta?.restrictedArea).toBe(true);
    expect(mustang.stats.count).toBeGreaterThanOrEqual(10);
    expect(mustang.stats.pricedCount).toBeGreaterThanOrEqual(6);

    const kanchenjunga = buildBestHubView(getBestHubBySlug("kanchenjunga")!, dataset);
    expect(kanchenjunga.routeMeta?.restrictedArea).toBe(true);
    expect(kanchenjunga.stats.count).toBeGreaterThanOrEqual(10);
    expect(kanchenjunga.stats.pricedCount).toBeGreaterThanOrEqual(6);

    const women = buildBestHubView(getBestHubBySlug("women-travelers")!, dataset);
    expect(women.routeMeta).toBeNull();
    expect(women.stats.count).toBeGreaterThan(0);
    expect(women.stats.localCount).toBeLessThanOrEqual(women.stats.count);
  });
});

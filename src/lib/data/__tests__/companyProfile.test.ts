import { describe, expect, it } from "vitest";
import { loadDataset } from "../repository";
import {
  buildProfilePackages,
  formatAuditDate,
  formatCountryName,
  formatFemaleGuideSummary,
  formatLodgeTier,
  formatOperatorRole,
  formatPricingBasis,
  formatPricingTransparency,
  getEbcMarketContext,
  getPeerComparisons,
} from "../companyProfile";

describe("Company profile view-model helpers", () => {
  const dataset = loadDataset();
  const nht = dataset.companies.find((c) => c.slug === "nepal-hiking-team")!;
  const threeSisters = dataset.companies.find((c) => c.slug === "3-sisters-adventure-trekking")!;
  const ke = dataset.companies.find((c) => c.slug === "ke-adventure-travel")!;

  it("formats all enum values in plain English without underscores", () => {
    const samples = [
      formatOperatorRole("direct_nepal_operator"),
      formatOperatorRole("intl_own_nepal_ops"),
      formatOperatorRole("intl_reseller_dmc"),
      formatLodgeTier("standard_teahouse"),
      formatLodgeTier("upgraded_teahouse"),
      formatLodgeTier("true_luxury_lodge"),
      formatPricingTransparency("published_itemized"),
      formatPricingTransparency("published_summary"),
      formatPricingTransparency("quote_only"),
      formatPricingBasis("group_per_person"),
      formatPricingBasis("2pax_private"),
      formatPricingBasis("solo_private"),
      formatCountryName("NP"),
      formatCountryName("GB"),
      formatAuditDate("2026-12-25"),
      formatFemaleGuideSummary(threeSisters),
      formatFemaleGuideSummary(nht),
    ];

    for (const text of samples) {
      expect(text.length).toBeGreaterThan(2);
      expect(text).not.toContain("_");
    }
    expect(formatCountryName("NP")).toBe("Nepal");
    expect(formatCountryName("GB")).toBe("United Kingdom");
    expect(formatAuditDate("2026-12-25")).toBe("25 December 2026");
  });

  it("buildProfilePackages handles both priced and quote-only operators", () => {
    const nhtPkgs = buildProfilePackages(nht);
    expect(nhtPkgs.length).toBeGreaterThan(0);
    for (const pkg of nhtPkgs) {
      expect(pkg.addedUsd).toBeGreaterThanOrEqual(0);
      expect(pkg.allInUsd).toBe(pkg.advertisedUsd + pkg.addedUsd);
      expect(pkg.pacingLabel.length).toBeGreaterThan(5);
    }

    const threeSistersPkgs = buildProfilePackages(threeSisters);
    expect(threeSistersPkgs).toHaveLength(0);
  });

  it("getEbcMarketContext returns clamped percentages for priced EBC operators and null otherwise", () => {
    const ctx = getEbcMarketContext(nht, dataset);
    expect(ctx).not.toBeNull();
    expect(ctx!.sampleSize).toBeGreaterThan(0);
    expect(ctx!.markerPct).toBeGreaterThanOrEqual(2);
    expect(ctx!.markerPct).toBeLessThanOrEqual(98);
    expect(ctx!.avgLocalPct).toBeGreaterThanOrEqual(2);
    expect(ctx!.avgLocalPct).toBeLessThanOrEqual(98);
    expect(ctx!.avgIntlPct).toBeGreaterThanOrEqual(2);
    expect(ctx!.avgIntlPct).toBeLessThanOrEqual(98);

    expect(getEbcMarketContext(threeSisters, dataset)).toBeNull();
  });

  it("getPeerComparisons finds editorial matchups, excludes self, and picks 3 distinct peers", () => {
    const nhtPeers = getPeerComparisons(nht, dataset);
    expect(nhtPeers.editorialMatchups.length).toBeGreaterThan(0);
    expect(nhtPeers.peers).toHaveLength(3);

    const nhtPeerSlugs = new Set(nhtPeers.peers.map((p) => p.slug));
    expect(nhtPeerSlugs.size).toBe(3);
    expect(nhtPeerSlugs.has(nht.slug)).toBe(false);
    for (const m of nhtPeers.editorialMatchups) {
      expect(m.otherCompany.slug).not.toBe(nht.slug);
      expect(nhtPeerSlugs.has(m.otherCompany.slug)).toBe(false);
    }

    const sisterPeers = getPeerComparisons(threeSisters, dataset);
    expect(sisterPeers.editorialMatchups.length).toBeGreaterThan(0);
    expect(sisterPeers.peers).toHaveLength(3);
    expect(sisterPeers.peers.some((p) => p.slug === threeSisters.slug)).toBe(false);

    const kePeers = getPeerComparisons(ke, dataset);
    expect(kePeers.peers).toHaveLength(3);
    expect(kePeers.peers.some((p) => p.slug === ke.slug)).toBe(false);
  });
});

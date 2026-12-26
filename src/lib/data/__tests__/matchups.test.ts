import { describe, expect, it } from "vitest";
import { CURATED_MATCHUPS } from "../matchups";
import { loadDataset } from "../repository";

describe("Curated editorial matchups integrity", () => {
  it("enforces alphabetical slugA < slugB ordering, uniqueness, and valid dataset references", () => {
    const dataset = loadDataset();
    const validSlugs = new Set(dataset.companies.map((c) => c.slug));
    const seen = new Set<string>();

    expect(CURATED_MATCHUPS.length).toBeGreaterThanOrEqual(5);

    for (const m of CURATED_MATCHUPS) {
      expect(m.slugA < m.slugB, `Expected alphabetical order: ${m.slugA} < ${m.slugB}`).toBe(true);
      expect(m.slug).toBe(`${m.slugA}-vs-${m.slugB}`);
      expect(seen.has(m.slug), `Duplicate matchup slug: ${m.slug}`).toBe(false);
      seen.add(m.slug);
      expect(validSlugs.has(m.slugA), `Missing company slugA: ${m.slugA}`).toBe(true);
      expect(validSlugs.has(m.slugB), `Missing company slugB: ${m.slugB}`).toBe(true);
    }
  });
});

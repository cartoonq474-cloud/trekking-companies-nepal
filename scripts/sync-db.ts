/**
 * TCN Zod Validator & Neon PostgreSQL Sync CLI
 * Usage:
 *   npm run data:validate   (validates all YAML files & normalization math; zero DB needed)
 *   npm run data:sync       (validates + upserts into Neon PostgreSQL via Drizzle)
 */
import { loadDataset } from "../src/lib/data/repository";
import { getDb } from "../src/db";
import * as schema from "../src/db/schema";

async function main() {
  const validateOnly = process.argv.includes("--validate-only");
  const dataset = loadDataset();

  console.log("=== TCN Data Validation Summary ===");
  console.log(`Routes validated:      ${dataset.routes.length}`);
  console.log(`Authorities validated: ${dataset.authorities.length}`);
  console.log(`Sources validated:     ${dataset.sources.length}`);
  console.log(`Companies validated:   ${dataset.companies.length}`);

  let totalPackages = 0;
  for (const company of dataset.companies) {
    totalPackages += company.packages.length;
    for (const cred of company.credentials) {
      if (!dataset.authorityMap[cred.authorityId]) {
        throw new Error(`Unknown authorityId "${cred.authorityId}" on company ${company.slug}`);
      }
      if (!dataset.sourceMap[cred.sourceId]) {
        throw new Error(`Unknown sourceId "${cred.sourceId}" on company ${company.slug}`);
      }
    }
    for (const claim of company.claims) {
      if (!dataset.sourceMap[claim.sourceId]) {
        throw new Error(`Unknown sourceId "${claim.sourceId}" on claim ${claim.attributeKey} (${company.slug})`);
      }
    }
  }
  console.log(`Benchmark packages:    ${totalPackages}`);
  console.log("0 validation errors.");

  if (validateOnly) {
    return;
  }

  const db = getDb();
  if (!db) {
    console.log("DATABASE_URL is not configured. Skipping PostgreSQL upsert (validate-only mode complete).");
    return;
  }

  console.log("Syncing validated records into Neon PostgreSQL...");

  // Upsert regions & routes
  for (const r of dataset.routes) {
    await db
      .insert(schema.regions)
      .values({
        id: r.regionId,
        slug: r.regionId.replace("tcn:region:", ""),
        name: r.regionName,
        protectedAreaName: r.protectedAreaName,
        permitAuthority: r.permitAuthority,
      })
      .onConflictDoNothing();

    await db
      .insert(schema.routes)
      .values({
        id: r.id,
        slug: r.slug,
        name: r.name,
        shortName: r.shortName,
        regionId: r.regionId,
        typicalDays: r.typicalDays,
        maxAltitudeM: r.maxAltitudeM,
        wmsMinDays: r.wmsMinDays,
        wmsMinRestDays: r.wmsMinRestDays,
        restrictedArea: r.restrictedArea,
        soloRapAllowed: r.soloRapAllowed,
        intlPermitUsd: r.intlPermitUsd,
        saarcPermitUsd: r.saarcPermitUsd,
        baselineTrailExtrasUsd: r.baselineTrailExtrasUsd,
        allowanceVersion: r.allowanceVersion,
      })
      .onConflictDoNothing();
  }

  for (const a of dataset.authorities) {
    await db.insert(schema.credentialAuthorities).values(a).onConflictDoNothing();
  }

  for (const s of dataset.sources) {
    await db.insert(schema.sources).values(s).onConflictDoNothing();
  }

  for (const c of dataset.companies) {
    const locId = `tcn:loc:${c.hqCountry.toLowerCase()}-${c.hqCity.toLowerCase().replace(/\s+/g, "-")}`;
    await db
      .insert(schema.locations)
      .values({
        id: locId,
        city: c.hqCity,
        neighborhood: c.hqNeighborhood,
        country: c.hqCountry,
      })
      .onConflictDoNothing();

    await db
      .insert(schema.companies)
      .values({
        id: c.id,
        slug: c.slug,
        brandName: c.brandName,
        legalName: c.legalName,
        aliasNames: c.aliasNames,
        profileTier: c.profileTier,
        operatorRole: c.operatorRole,
        foundedYear: c.foundedYear,
        hqLocationId: locId,
        officeAddress: c.officeAddress,
        officeVerifiedStatus: c.officeVerifiedStatus,
        websiteUrl: c.websiteUrl,
        budgetTier: c.budgetTier,
        lodgeTier: c.lodgeTier,
        femaleGuideStatus: c.femaleGuideStatus,
        womenLed: c.womenLed,
        privateAvailable: c.privateAvailable,
        smallGroupAvailable: c.smallGroupAvailable,
        groupSizeMin: c.groupSizeMin,
        groupSizeMax: c.groupSizeMax,
        heliSupportStatus: c.heliSupportStatus,
        pricingTransparency: c.pricingTransparency,
        completenessPct: c.completenessPct,
        indexable: c.indexable,
        lastFullAuditAt: c.lastFullAuditAt,
        editorialSummary: c.editorialSummary,
        strengths: c.strengths,
        limitations: c.limitations,
        bestSuitedFor: c.bestSuitedFor,
        notIdealFor: c.notIdealFor,
        externalLinks: c.externalLinks,
      })
      .onConflictDoNothing();

    for (const pkg of c.packages) {
      await db
        .insert(schema.benchmarkPackages)
        .values({
          id: pkg.id,
          companyId: c.id,
          routeId: dataset.routeMap[pkg.routeSlug].id,
          seasonYear: pkg.seasonYear,
          packageName: pkg.packageName,
          advertisedPriceUsd: pkg.advertisedPriceUsd,
          pricingBasis: pkg.pricingBasis,
          durationDays: pkg.durationDays,
          acclimatizationDays: pkg.acclimatizationDays,
          singleSupplementUsd: pkg.singleSupplementUsd,
          lodgeTier: pkg.lodgeTier,
          inclusionsJson: pkg.inclusions,
          porterRatio: pkg.porterRatio,
          weatherDelayPolicyNote: pkg.weatherDelayPolicyNote,
          normalizedAllInUsd: pkg.normalization.normalizedAllInUsd,
          normalizationBreakdownJson: pkg.normalization,
          sourceId: pkg.sourceId,
          verifiedAt: pkg.verifiedAt,
        })
        .onConflictDoNothing();
    }
  }

  console.log("Database sync completed successfully.");
}

main().catch((err) => {
  console.error("Data validation/sync failed:", err);
  process.exit(1);
});

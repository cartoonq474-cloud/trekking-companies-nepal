import fs from "fs";
import path from "path";
import YAML from "yaml";
import {
  AuthorityYamlSchema,
  BenchmarkPackageYamlSchema,
  CompanyYamlSchema,
  RouteYamlSchema,
  SourceYamlSchema,
  type AuthorityRecord,
  type BenchmarkPackageRecord,
  type CompanyRecord,
  type RouteRecord,
  type SourceRecord,
} from "@/lib/validation/schemas";
import {
  calculateNormalizedAllIn,
  type NormalizationResult,
} from "@/lib/normalization/calculateAllIn";

export interface EnrichedPackage extends BenchmarkPackageRecord {
  normalization: NormalizationResult;
  routeName: string;
}

export interface EnrichedCompany extends CompanyRecord {
  packages: EnrichedPackage[];
  primaryEbcPackage: EnrichedPackage | null;
  minNormalizedUsd: number | null;
  verifiedCredentialLabels: string[];
  taanStatus: string;
}

export interface LoadedDataset {
  routes: RouteRecord[];
  authorities: AuthorityRecord[];
  sources: SourceRecord[];
  companies: EnrichedCompany[];
  routeMap: Record<string, RouteRecord>;
  authorityMap: Record<string, AuthorityRecord>;
  sourceMap: Record<string, SourceRecord>;
}

const DATA_ROOT = path.join(process.cwd(), "data");

function readYamlFile<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf8");
  return YAML.parse(raw) as T;
}

let cachedDataset: LoadedDataset | null = null;

export function loadDataset(): LoadedDataset {
  if (cachedDataset && process.env.NODE_ENV === "production") {
    return cachedDataset;
  }

  const routesRaw = readYamlFile<unknown[]>(path.join(DATA_ROOT, "routes.yaml"));
  const routes = routesRaw.map((r) => RouteYamlSchema.parse(r));
  const routeMap = Object.fromEntries(routes.map((r) => [r.slug, r]));

  const authoritiesRaw = readYamlFile<unknown[]>(path.join(DATA_ROOT, "authorities.yaml"));
  const authorities = authoritiesRaw.map((a) => AuthorityYamlSchema.parse(a));
  const authorityMap = Object.fromEntries(authorities.map((a) => [a.id, a]));

  const sourcesRaw = readYamlFile<unknown[]>(path.join(DATA_ROOT, "sources.yaml"));
  const sources = sourcesRaw.map((s) => SourceYamlSchema.parse(s));
  const sourceMap = Object.fromEntries(sources.map((s) => [s.id, s]));

  const companiesDir = path.join(DATA_ROOT, "companies");
  const companyFiles = fs
    .readdirSync(companiesDir)
    .filter((f) => f.endsWith(".yaml") || f.endsWith(".yml"))
    .sort();
  const baseCompanies = companyFiles.map((file) =>
    CompanyYamlSchema.parse(readYamlFile<unknown>(path.join(companiesDir, file)))
  );

  const packagesRaw = readYamlFile<unknown[]>(
    path.join(DATA_ROOT, "packages", "benchmark-packages.yaml")
  );
  const allPackages = packagesRaw.map((p) => BenchmarkPackageYamlSchema.parse(p));

  const companies: EnrichedCompany[] = baseCompanies.map((company) => {
    const companyPkgs: EnrichedPackage[] = allPackages
      .filter((p) => p.companySlug === company.slug)
      .map((p) => ({
        ...p,
        routeName: routeMap[p.routeSlug]?.name ?? p.routeSlug,
        normalization: calculateNormalizedAllIn(p),
      }));

    const primaryEbcPackage =
      companyPkgs.find((p) => p.routeSlug === "everest-base-camp") ?? null;

    const minNormalizedUsd =
      companyPkgs.length > 0
        ? Math.min(...companyPkgs.map((p) => p.normalization.normalizedAllInUsd))
        : null;

    const verifiedCredentialLabels = company.credentials
      .filter((c) => c.epistemicState === "verified")
      .map((c) => authorityMap[c.authorityId]?.shortName ?? c.authorityId);

    const taanCred = company.credentials.find(
      (c) => c.authorityId === "taan" || c.authorityId === "taan-pokhara"
    );

    return {
      ...company,
      packages: companyPkgs,
      primaryEbcPackage,
      minNormalizedUsd,
      verifiedCredentialLabels,
      taanStatus: taanCred?.epistemicState ?? "not_publicly_documented",
    };
  });

  const dataset: LoadedDataset = {
    routes,
    authorities,
    sources,
    companies,
    routeMap,
    authorityMap,
    sourceMap,
  };

  if (process.env.NODE_ENV === "production") {
    cachedDataset = dataset;
  }
  return dataset;
}

export function getCompanyBySlug(slug: string): EnrichedCompany | undefined {
  return loadDataset().companies.find((c) => c.slug === slug);
}

export function computeEbcIndexStats(dataset = loadDataset()) {
  const ebcPackages = dataset.companies
    .map((c) => ({ company: c, pkg: c.primaryEbcPackage }))
    .filter((row): row is { company: EnrichedCompany; pkg: EnrichedPackage } => row.pkg !== null);

  const avg = (nums: number[]) =>
    nums.length === 0 ? 0 : Math.round(nums.reduce((a, b) => a + b, 0) / nums.length);

  const localRows = ebcPackages.filter((r) => r.company.operatorRole === "direct_nepal_operator");
  const intlRows = ebcPackages.filter((r) => r.company.operatorRole !== "direct_nepal_operator");

  return {
    sampleSize: ebcPackages.length,
    rows: ebcPackages,
    avgStickerUsd: avg(ebcPackages.map((r) => r.pkg.advertisedPriceUsd)),
    avgNormalizedUsd: avg(ebcPackages.map((r) => r.pkg.normalization.normalizedAllInUsd)),
    avgGapUsd: avg(ebcPackages.map((r) => r.pkg.normalization.gapUsd)),
    localAvgNormalizedUsd: avg(localRows.map((r) => r.pkg.normalization.normalizedAllInUsd)),
    intlAvgNormalizedUsd: avg(intlRows.map((r) => r.pkg.normalization.normalizedAllInUsd)),
    localCount: localRows.length,
    intlCount: intlRows.length,
  };
}

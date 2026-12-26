import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  companySubmissions,
  travelerReviews,
  type ReviewSubRatings,
  type SubmittedRegistration,
} from "@/db/schema";
import {
  loadDataset,
  type EnrichedCompany,
  type LoadedDataset,
} from "@/lib/data/repository";
import type {
  AuthorityRecord,
  OperatorRoleSchema,
  RouteRecord,
  SourceRecord,
} from "@/lib/validation/schemas";
import type { z } from "zod";

export const TCN_SUBMISSION_SOURCE_ID = "src:tcn-submission-2027";

export interface PublicTravelerReview {
  id: string;
  companySlug: string | null;
  companyName: string;
  routeSlug: string | null;
  routeName: string;
  tripMonth: number;
  tripYear: number;
  pricePaidUsd: number | null;
  overallRating: number;
  subRatings: ReviewSubRatings;
  title: string;
  body: string;
  displayName: string;
  isAnonymous: boolean;
  reviewerCountry: string;
  bookingVerified: boolean;
  helpfulCount: number;
  operatorReply: string | null;
  operatorReplyAuthor: string | null;
  operatorReplyRole: string | null;
  operatorRepliedAt: string | null;
  createdAt: string;
}

export interface CompanyReviewSummary {
  count: number;
  avgRating: number;
  bookingVerifiedCount: number;
  subAverages: ReviewSubRatings;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function averageOrNull(values: Array<number | null | undefined>): number | null {
  const valid = values.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (valid.length === 0) return null;
  return round2(valid.reduce((sum, v) => sum + v, 0) / valid.length);
}

export function computeReviewSummary(reviews: PublicTravelerReview[]): CompanyReviewSummary {
  if (reviews.length === 0) {
    return {
      count: 0,
      avgRating: 0,
      bookingVerifiedCount: 0,
      subAverages: {
        guideQuality: null,
        safetyAltitude: null,
        priceTransparency: null,
        porterWelfare: null,
        communication: null,
      },
    };
  }

  return {
    count: reviews.length,
    avgRating: round2(reviews.reduce((sum, r) => sum + r.overallRating, 0) / reviews.length),
    bookingVerifiedCount: reviews.filter((r) => r.bookingVerified).length,
    subAverages: {
      guideQuality: averageOrNull(reviews.map((r) => r.subRatings.guideQuality)),
      safetyAltitude: averageOrNull(reviews.map((r) => r.subRatings.safetyAltitude)),
      priceTransparency: averageOrNull(reviews.map((r) => r.subRatings.priceTransparency)),
      porterWelfare: averageOrNull(reviews.map((r) => r.subRatings.porterWelfare)),
      communication: averageOrNull(reviews.map((r) => r.subRatings.communication)),
    },
  };
}

export interface ApprovedSubmissionRow {
  id: string;
  slug: string | null;
  brandName: string;
  legalName: string | null;
  websiteUrl: string;
  foundedYear: number | null;
  hqCity: string;
  hqCountry: string;
  officeAddress: string | null;
  operatorRole: string;
  registrationsJson: SubmittedRegistration[];
  routeSlugsJson: string[];
  pricingUrl: string | null;
  womenLed: boolean;
  privateAvailable: boolean;
  smallGroupAvailable: boolean;
  editorialSummary: string | null;
  verifiedRegistrations: boolean;
  moderatedAt: Date | null;
  createdAt: Date;
}

const VALID_ROLES = new Set(["direct_nepal_operator", "intl_own_nepal_ops", "intl_reseller_dmc"]);

function toIsoDate(value: Date | null | undefined): string {
  const date = value instanceof Date && !Number.isNaN(value.getTime()) ? value : new Date();
  return date.toISOString().slice(0, 10);
}

export function mapApprovedSubmissionToCompany(
  sub: ApprovedSubmissionRow,
  routeMap: Record<string, RouteRecord>,
  authorityMap: Record<string, AuthorityRecord>
): EnrichedCompany {
  const slug = (sub.slug ?? "").trim();
  const auditDate = toIsoDate(sub.moderatedAt ?? sub.createdAt);
  const role = (
    VALID_ROLES.has(sub.operatorRole) ? sub.operatorRole : "direct_nepal_operator"
  ) as z.infer<typeof OperatorRoleSchema>;

  const regs = Array.isArray(sub.registrationsJson) ? sub.registrationsJson : [];
  const credentials =
    regs.length > 0
      ? regs.map((reg) => ({
          authorityId: reg.authorityId,
          regNumber: reg.regNumber?.trim() || null,
          epistemicState: sub.verifiedRegistrations
            ? ("verified" as const)
            : ("company_disclosed" as const),
          sourceId: TCN_SUBMISSION_SOURCE_ID,
          verifiedAt: auditDate,
          notes: reg.url
            ? `Reference link: ${reg.url}`
            : sub.verifiedRegistrations
              ? "Checked against public registry during listing approval."
              : "Self-reported during company listing submission.",
        }))
      : [
          {
            authorityId: "taan",
            regNumber: null,
            epistemicState: "not_publicly_documented" as const,
            sourceId: TCN_SUBMISSION_SOURCE_ID,
            verifiedAt: auditDate,
            notes: "No registration numbers were included in the original listing submission.",
          },
        ];

  const validRoutes = (Array.isArray(sub.routeSlugsJson) ? sub.routeSlugsJson : []).filter(
    (r) => r.trim().length > 0
  );
  const routeSlugs = validRoutes.length > 0 ? validRoutes : ["everest-base-camp"];

  const verifiedCredentialLabels = credentials
    .filter((c) => c.epistemicState === "verified")
    .map((c) => authorityMap[c.authorityId]?.shortName ?? c.authorityId);

  const taanCred = credentials.find(
    (c) => c.authorityId === "taan" || c.authorityId === "taan-pokhara"
  );

  const routeNames = routeSlugs
    .slice(0, 3)
    .map((rs) => routeMap[rs]?.shortName ?? rs)
    .join(", ");

  const defaultSummary = `${sub.brandName} is a ${
    role === "direct_nepal_operator" ? "Nepal-based trekking operator" : "trekking operator"
  } headquartered in ${sub.hqCity}, ${sub.hqCountry}, covering ${routeNames}. This listing was submitted to Trekking Companies Nepal and approved by a quality rater; full 14-point package cost normalization is pending.`;

  const summary =
    sub.editorialSummary && sub.editorialSummary.trim().length >= 30
      ? sub.editorialSummary.trim()
      : defaultSummary;

  const claims: EnrichedCompany["claims"] = [
    {
      attributeKey: "listing_provenance",
      label: "Listing provenance",
      valueText:
        "Submitted via Add Your Company and reviewed by a TCN quality rater before automatic publication.",
      epistemicState: sub.verifiedRegistrations ? "verified" : "company_disclosed",
      confidenceLevel: sub.verifiedRegistrations ? "medium" : "low",
      sourceId: TCN_SUBMISSION_SOURCE_ID,
      verifiedAt: auditDate,
    },
    {
      attributeKey: "package_pricing_audit",
      label: "Normalized package pricing",
      valueText: sub.pricingUrl
        ? `Pricing page provided (${sub.pricingUrl}); 14-point all-in normalization not yet completed.`
        : "Not yet audited against TCN's 14-point all-in cost baseline.",
      epistemicState: sub.pricingUrl ? "company_disclosed" : "not_publicly_documented",
      confidenceLevel: "medium",
      sourceId: TCN_SUBMISSION_SOURCE_ID,
      verifiedAt: auditDate,
    },
  ];

  const externalLinks = sub.pricingUrl
    ? [{ label: "Published pricing page", url: sub.pricingUrl }]
    : [];

  return {
    isFictionalPrototype: false,
    id: `tcn:org:sub:${slug}`,
    slug,
    brandName: sub.brandName,
    legalName: sub.legalName?.trim() || null,
    aliasNames: [],
    profileTier: "tier1_registry",
    operatorRole: role,
    foundedYear: sub.foundedYear ?? null,
    hqCity: sub.hqCity,
    hqNeighborhood: null,
    hqCountry: sub.hqCountry,
    officeAddress: sub.officeAddress?.trim() || null,
    officeVerifiedStatus: sub.officeAddress ? "company_disclosed" : "not_publicly_documented",
    websiteUrl: sub.websiteUrl,
    budgetTier: "mid_range",
    lodgeTier: "standard_teahouse",
    femaleGuideStatus: sub.womenLed ? "company_disclosed" : "not_publicly_documented",
    womenLed: Boolean(sub.womenLed),
    privateAvailable: Boolean(sub.privateAvailable),
    smallGroupAvailable: Boolean(sub.smallGroupAvailable),
    groupSizeMin: null,
    groupSizeMax: null,
    heliSupportStatus: "not_publicly_documented",
    pricingTransparency: sub.pricingUrl ? "published_summary" : "quote_only",
    completenessPct: sub.verifiedRegistrations ? 65 : 50,
    indexable: true,
    lastFullAuditAt: auditDate,
    editorialSummary: summary,
    strengths: [
      `Active trekking operator listed in ${sub.hqCity}, ${sub.hqCountry}.`,
      `Covers ${routeNames}.`,
    ],
    limitations: [
      "14-point all-in package cost normalization has not yet been completed for this listing.",
      "Public safety and porter-welfare policies should be confirmed in writing before booking.",
    ],
    bestSuitedFor: [
      `Travelers comparing options for ${routeNames}.`,
      "Trekkers willing to verify written inclusions and permits directly.",
    ],
    notIdealFor: [
      "Travelers requiring a completed TCN 14-point package cost audit before enquiring.",
    ],
    routeSlugs,
    specializations: sub.womenLed ? ["women-led"] : [],
    travelerSegments: [],
    disclosedGroundPartner: null,
    credentials,
    claims,
    externalLinks,
    packages: [],
    primaryEbcPackage: null,
    minNormalizedUsd: null,
    verifiedCredentialLabels,
    taanStatus: taanCred?.epistemicState ?? "not_publicly_documented",
  };
}

const SUBMISSION_SOURCE_RECORD: SourceRecord = {
  id: TCN_SUBMISSION_SOURCE_ID,
  sourceType: "company_website",
  title: "TCN Moderated Company Listing Submission",
  sourceUrl: null,
  archiveSnapshotPath: null,
  capturedAt: "2026-12-26",
  notes:
    "Details submitted via /add-company/ and approved by a TCN quality rater before automatic publication.",
};

export async function loadDatasetWithApprovedCompanies(): Promise<LoadedDataset> {
  const base = loadDataset();
  const db = getDb();
  if (!db) {
    return base;
  }

  try {
    const rows = await db
      .select()
      .from(companySubmissions)
      .where(eq(companySubmissions.status, "approved"))
      .orderBy(desc(companySubmissions.moderatedAt));

    if (rows.length === 0) {
      return base;
    }

    const existingSlugs = new Set(base.companies.map((c) => c.slug));
    const added: EnrichedCompany[] = [];

    for (const row of rows) {
      const slug = row.slug?.trim();
      if (!slug || existingSlugs.has(slug)) {
        continue;
      }
      existingSlugs.add(slug);
      added.push(mapApprovedSubmissionToCompany(row, base.routeMap, base.authorityMap));
    }

    if (added.length === 0) {
      return base;
    }

    return {
      ...base,
      sourceMap: {
        ...base.sourceMap,
        [TCN_SUBMISSION_SOURCE_ID]: SUBMISSION_SOURCE_RECORD,
      },
      companies: [...base.companies, ...added],
    };
  } catch (err) {
    console.error("[TCN liveData] Failed to load approved company submissions:", err);
    return base;
  }
}

export async function getCompanyBySlugLive(
  slug: string
): Promise<{ company: EnrichedCompany; dataset: LoadedDataset } | null> {
  const dataset = await loadDatasetWithApprovedCompanies();
  const company = dataset.companies.find((c) => c.slug === slug);
  if (!company) return null;
  return { company, dataset };
}

function mapReviewRowToPublic(row: typeof travelerReviews.$inferSelect): PublicTravelerReview {
  return {
    id: row.id,
    companySlug: row.companySlug,
    companyName: row.companyName,
    routeSlug: row.routeSlug,
    routeName: row.routeName,
    tripMonth: row.tripMonth,
    tripYear: row.tripYear,
    pricePaidUsd: row.pricePaidUsd,
    overallRating: row.overallRating,
    subRatings: row.subRatingsJson,
    title: row.title,
    body: row.body,
    displayName: row.isAnonymous ? "Anonymous trekker" : row.reviewerName,
    isAnonymous: row.isAnonymous,
    reviewerCountry: row.reviewerCountry,
    bookingVerified: row.bookingVerified,
    helpfulCount: row.helpfulCount,
    operatorReply: row.operatorReply,
    operatorReplyAuthor: row.operatorReplyAuthor ?? null,
    operatorReplyRole: row.operatorReplyRole ?? null,
    operatorRepliedAt:
      row.operatorRepliedAt instanceof Date && !Number.isNaN(row.operatorRepliedAt.getTime())
        ? row.operatorRepliedAt.toISOString()
        : null,
    createdAt: (row.createdAt instanceof Date ? row.createdAt : new Date()).toISOString(),
  };
}

export async function getApprovedReviewsForCompany(
  companySlug: string
): Promise<PublicTravelerReview[]> {
  const db = getDb();
  if (!db) return [];

  try {
    const rows = await db
      .select()
      .from(travelerReviews)
      .where(
        and(eq(travelerReviews.companySlug, companySlug), eq(travelerReviews.status, "approved"))
      )
      .orderBy(desc(travelerReviews.createdAt));

    return rows.map(mapReviewRowToPublic);
  } catch (err) {
    console.error("[TCN liveData] Failed to load company reviews:", err);
    return [];
  }
}

export async function getAllApprovedReviews(options?: {
  routeSlug?: string;
  limit?: number;
}): Promise<PublicTravelerReview[]> {
  const db = getDb();
  if (!db) return [];

  try {
    const whereClause =
      options?.routeSlug && options.routeSlug !== "all"
        ? and(
            eq(travelerReviews.status, "approved"),
            eq(travelerReviews.routeSlug, options.routeSlug)
          )
        : eq(travelerReviews.status, "approved");

    const rows = await db
      .select()
      .from(travelerReviews)
      .where(whereClause)
      .orderBy(desc(travelerReviews.createdAt))
      .limit(options?.limit ?? 100);

    return rows.map(mapReviewRowToPublic);
  } catch (err) {
    console.error("[TCN liveData] Failed to load approved reviews:", err);
    return [];
  }
}

export async function getApprovedReviewSummaryMap(): Promise<
  Record<string, { count: number; avgRating: number }>
> {
  const reviews = await getAllApprovedReviews({ limit: 1000 });
  const grouped = new Map<string, number[]>();
  for (const r of reviews) {
    if (!r.companySlug) continue;
    const list = grouped.get(r.companySlug) ?? [];
    list.push(r.overallRating);
    grouped.set(r.companySlug, list);
  }

  const out: Record<string, { count: number; avgRating: number }> = {};
  for (const [slug, ratings] of grouped.entries()) {
    out[slug] = {
      count: ratings.length,
      avgRating: round2(ratings.reduce((a, b) => a + b, 0) / ratings.length),
    };
  }
  return out;
}

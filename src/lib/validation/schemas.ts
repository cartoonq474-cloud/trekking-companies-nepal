import { z } from "zod";

export const EpistemicStateSchema = z.enum([
  "verified",
  "company_disclosed",
  "not_publicly_documented",
  "not_applicable",
  "disputed_under_review",
]);
export type EpistemicState = z.infer<typeof EpistemicStateSchema>;

export const ConfidenceLevelSchema = z.enum(["high", "medium", "low"]);
export const ProfileTierSchema = z.enum(["tier1_registry", "tier2_audited"]);
export const OperatorRoleSchema = z.enum([
  "direct_nepal_operator",
  "intl_own_nepal_ops",
  "intl_reseller_dmc",
]);
export const BudgetTierSchema = z.enum(["budget", "mid_range", "premium", "luxury"]);
export const LodgeTierSchema = z.enum([
  "standard_teahouse",
  "upgraded_teahouse",
  "true_luxury_lodge",
]);
export const PricingTransparencySchema = z.enum([
  "published_itemized",
  "published_summary",
  "quote_only",
]);
export const SourceTypeSchema = z.enum([
  "official_registry",
  "company_website",
  "direct_questionnaire",
  "mystery_shopper",
  "local_field_check",
  "third_party_record",
]);

export const InclusionStatusSchema = z.enum([
  "included",
  "excluded",
  "optional_addon",
  "not_documented",
]);
export type InclusionStatus = z.infer<typeof InclusionStatusSchema>;

export const IsoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date");

export const InclusionMatrixSchema = z.object({
  domestic_flights: InclusionStatusSchema,
  ramechhap_transfer: InclusionStatusSchema,
  weather_delay_coverage: InclusionStatusSchema,
  permits: InclusionStatusSchema,
  trail_meals: InclusionStatusSchema,
  kathmandu_hotel: InclusionStatusSchema,
  airport_transfers: InclusionStatusSchema,
  licensed_guide: InclusionStatusSchema,
  porter_support: InclusionStatusSchema,
  staff_insurance: InclusionStatusSchema,
  gear_loan: InclusionStatusSchema,
  drinking_water: InclusionStatusSchema,
  trail_extras: InclusionStatusSchema,
  customary_tips: InclusionStatusSchema,
});
export type InclusionMatrix = z.infer<typeof InclusionMatrixSchema>;

export const RouteYamlSchema = z.object({
  id: z.string().min(2),
  slug: z.string().min(2),
  name: z.string().min(2),
  shortName: z.string().min(2),
  regionId: z.string().min(2),
  regionName: z.string().min(2),
  protectedAreaName: z.string().min(2),
  permitAuthority: z.string().min(2),
  typicalDays: z.number().int().positive(),
  maxAltitudeM: z.number().int().positive(),
  wmsMinDays: z.number().int().positive(),
  wmsMinRestDays: z.number().int().nonnegative(),
  restrictedArea: z.boolean(),
  soloRapAllowed: z.boolean(),
  intlPermitUsd: z.number().int().nonnegative(),
  saarcPermitUsd: z.number().int().nonnegative(),
  baselineTrailExtrasUsd: z.number().int().nonnegative(),
  allowanceVersion: z.string().min(2),
});
export type RouteRecord = z.infer<typeof RouteYamlSchema>;

export const AuthorityYamlSchema = z.object({
  id: z.string().min(2),
  slug: z.string().min(2),
  name: z.string().min(2),
  shortName: z.string().min(2),
  jurisdiction: z.string().min(2),
  officialUrl: z.string().url(),
  lookupNotes: z.string(),
});
export type AuthorityRecord = z.infer<typeof AuthorityYamlSchema>;

export const SourceYamlSchema = z.object({
  id: z.string().min(2),
  sourceType: SourceTypeSchema,
  title: z.string().min(2),
  sourceUrl: z.string().url().nullable(),
  archiveSnapshotPath: z.string().nullable(),
  capturedAt: IsoDateSchema,
  notes: z.string(),
});
export type SourceRecord = z.infer<typeof SourceYamlSchema>;

export const CompanyCredentialEdgeSchema = z.object({
  authorityId: z.string().min(2),
  regNumber: z.string().nullable(),
  epistemicState: EpistemicStateSchema,
  sourceId: z.string().min(2),
  verifiedAt: IsoDateSchema,
  notes: z.string().optional(),
});

export const CompanyClaimSchema = z.object({
  attributeKey: z.string().min(2),
  label: z.string().min(2),
  valueText: z.string().min(1),
  epistemicState: EpistemicStateSchema,
  confidenceLevel: ConfidenceLevelSchema.default("high"),
  sourceId: z.string().min(2),
  verifiedAt: IsoDateSchema,
});

export const CompanyYamlSchema = z.object({
  isFictionalPrototype: z.boolean().default(false),
  id: z.string().startsWith("tcn:org:"),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  brandName: z.string().min(2),
  legalName: z.string().nullable(),
  aliasNames: z.array(z.string()).default([]),
  profileTier: ProfileTierSchema,
  operatorRole: OperatorRoleSchema,
  foundedYear: z.number().int().min(1950).max(2027).nullable(),
  hqCity: z.string().min(2),
  hqNeighborhood: z.string().nullable(),
  hqCountry: z.string().min(2),
  officeAddress: z.string().nullable(),
  officeVerifiedStatus: EpistemicStateSchema,
  websiteUrl: z.string().url(),
  budgetTier: BudgetTierSchema,
  lodgeTier: LodgeTierSchema,
  femaleGuideStatus: EpistemicStateSchema,
  womenLed: z.boolean(),
  privateAvailable: z.boolean(),
  smallGroupAvailable: z.boolean(),
  groupSizeMin: z.number().int().positive().nullable(),
  groupSizeMax: z.number().int().positive().nullable(),
  heliSupportStatus: EpistemicStateSchema,
  pricingTransparency: PricingTransparencySchema,
  completenessPct: z.number().int().min(0).max(100),
  indexable: z.boolean(),
  lastFullAuditAt: IsoDateSchema,
  editorialSummary: z.string().min(30),
  strengths: z.array(z.string()).min(1),
  limitations: z.array(z.string()).min(1),
  bestSuitedFor: z.array(z.string()).min(1),
  notIdealFor: z.array(z.string()).min(1),
  routeSlugs: z.array(z.string()).min(1),
  specializations: z.array(z.string()).default([]),
  travelerSegments: z.array(z.string()).default([]),
  disclosedGroundPartner: z.string().nullable().default(null),
  credentials: z.array(CompanyCredentialEdgeSchema).min(1),
  claims: z.array(CompanyClaimSchema).min(1),
  externalLinks: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
});
export type CompanyRecord = z.infer<typeof CompanyYamlSchema>;

export const BenchmarkPackageYamlSchema = z.object({
  isFictionalPrototype: z.boolean().default(false),
  id: z.string().startsWith("tcn:pkg:"),
  companySlug: z.string().regex(/^[a-z0-9-]+$/),
  routeSlug: z.string().regex(/^[a-z0-9-]+$/),
  seasonYear: z.string().min(4),
  packageName: z.string().min(3),
  advertisedPriceUsd: z.number().int().positive(),
  pricingBasis: z.enum(["group_per_person", "2pax_private", "solo_private"]),
  durationDays: z.number().int().positive(),
  acclimatizationDays: z.number().int().nonnegative(),
  singleSupplementUsd: z.number().int().nonnegative().nullable(),
  lodgeTier: LodgeTierSchema,
  porterRatio: z.string().nullable(),
  weatherDelayPolicyNote: z.string(),
  inclusions: InclusionMatrixSchema,
  sourceId: z.string().min(2),
  verifiedAt: IsoDateSchema,
});
export type BenchmarkPackageRecord = z.infer<typeof BenchmarkPackageYamlSchema>;

export const CorrectionRequestSchema = z.object({
  companyName: z.string().min(2, "Company name is required").max(160),
  affectedField: z.string().min(2, "Please specify the affected field").max(160),
  proposedCorrection: z.string().min(10, "Please describe the factual correction").max(2500),
  evidenceUrl: z.string().url("Please provide a valid primary source URL"),
  submitterRole: z.enum([
    "company_representative",
    "traveler_with_evidence",
    "industry_association",
    "other",
  ]),
  contactEmail: z.string().email("Please enter a valid email address"),
  websiteHoneypot: z.string().max(0).optional(),
});
export type CorrectionRequestInput = z.infer<typeof CorrectionRequestSchema>;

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

export const SubRatingsSchema = z.object({
  guideQuality: z.number().int().min(1).max(5).nullable(),
  safetyAltitude: z.number().int().min(1).max(5).nullable(),
  priceTransparency: z.number().int().min(1).max(5).nullable(),
  porterWelfare: z.number().int().min(1).max(5).nullable(),
  communication: z.number().int().min(1).max(5).nullable(),
});
export type SubRatingsInput = z.infer<typeof SubRatingsSchema>;

export const TravelerReviewSubmitSchema = z.object({
  companySlug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .nullable()
    .optional(),
  companyName: z.string().trim().min(2, "Company name is required").max(160),
  routeSlug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .nullable()
    .optional(),
  routeName: z.string().trim().min(2, "Please select or enter the trek route").max(120),
  tripMonth: z.number().int().min(1, "Select a valid month").max(12, "Select a valid month"),
  tripYear: z
    .number()
    .int()
    .min(2018, "Year must be between 2018 and 2027")
    .max(2027, "Year must be between 2018 and 2027"),
  pricePaidUsd: z
    .number()
    .int()
    .min(100, "Price must be at least $100 USD")
    .max(50000, "Price must be under $50,000 USD")
    .nullable()
    .optional(),
  overallRating: z.number().int().min(1, "Overall rating is required").max(5),
  subRatings: SubRatingsSchema,
  title: z.string().trim().min(5, "Headline must be at least 5 characters").max(120),
  body: z
    .string()
    .trim()
    .min(40, "Please share at least 40 characters about your trek experience")
    .max(4000),
  reviewerName: z.string().trim().min(2, "Please enter your name or initials").max(80),
  isAnonymous: z.boolean().default(false),
  reviewerCountry: z.string().trim().min(2, "Please enter your country").max(80),
  reviewerEmail: z.string().trim().email("Please enter a valid private email address"),
  verificationNote: z.string().trim().max(400).optional(),
  agreedHonest: z.literal(true, {
    errorMap: () => ({ message: "Please confirm this review reflects your own trek experience" }),
  }),
  websiteHoneypot: z.string().max(0).optional(),
});
export type TravelerReviewSubmitInput = z.infer<typeof TravelerReviewSubmitSchema>;

export const SubmittedRegistrationSchema = z.object({
  authorityId: z.string().trim().min(2).max(40),
  regNumber: z.string().trim().max(80).optional(),
  url: z.string().trim().url("Please enter a valid registry URL").optional().or(z.literal("")),
});

export const CompanySubmissionSchema = z.object({
  brandName: z.string().trim().min(2, "Company name is required").max(160),
  legalName: z.string().trim().max(200).optional(),
  websiteUrl: z.string().trim().url("Please enter a valid official website URL (https://...)"),
  foundedYear: z
    .number()
    .int()
    .min(1950, "Founded year must be 1950 or later")
    .max(2027, "Founded year cannot be after 2027")
    .nullable()
    .optional(),
  hqCity: z.string().trim().min(2, "Headquarters city is required").max(80),
  hqCountry: z.string().trim().min(2, "Country is required").max(80),
  officeAddress: z.string().trim().max(240).optional(),
  operatorRole: OperatorRoleSchema,
  registrations: z.array(SubmittedRegistrationSchema).max(8).default([]),
  routeSlugs: z
    .array(z.string().trim().min(2).max(60))
    .min(1, "Select at least one trekking route")
    .max(10),
  pricingUrl: z.string().trim().url("Please enter a valid pricing URL").optional().or(z.literal("")),
  womenLed: z.boolean().default(false),
  privateAvailable: z.boolean().default(true),
  smallGroupAvailable: z.boolean().default(true),
  editorialSummary: z.string().trim().max(600).optional(),
  submitterName: z.string().trim().min(2, "Your name is required").max(100),
  submitterRole: z.enum([
    "owner_director",
    "staff_representative",
    "traveler_suggestion",
    "other",
  ]),
  submitterEmail: z.string().trim().email("Please enter a valid email address"),
  notes: z.string().trim().max(1500).optional(),
  websiteHoneypot: z.string().max(0).optional(),
});
export type CompanySubmissionInput = z.infer<typeof CompanySubmissionSchema>;

export const ReviewReplySubmitSchema = z.object({
  reviewId: z.string().trim().min(3, "Valid review ID is required").max(64),
  responderName: z.string().trim().min(2, "Your name is required").max(80),
  responderRole: z.string().trim().min(2, "Your title or role is required").max(80),
  responderEmail: z.string().trim().email("Please enter a valid company email address"),
  replyBody: z
    .string()
    .trim()
    .min(20, "Official response must be at least 20 characters")
    .max(1500, "Official response must be 1,500 characters or fewer"),
  verificationNote: z.string().trim().max(400).optional(),
  agreedRepresentative: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you are an authorized representative of this company",
    }),
  }),
  websiteHoneypot: z.string().max(0).optional(),
});
export type ReviewReplySubmitInput = z.infer<typeof ReviewReplySubmitSchema>;

const FREE_WEBMAIL_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "protonmail.com",
  "proton.me",
  "live.com",
]);

export function doesEmailMatchCompanyDomain(
  email: string,
  websiteUrl: string | null | undefined
): boolean {
  if (!email || !websiteUrl) return false;
  const atIdx = email.lastIndexOf("@");
  if (atIdx === -1) return false;
  const emailHost = email.slice(atIdx + 1).trim().toLowerCase().replace(/^www\./, "");
  if (!emailHost || FREE_WEBMAIL_DOMAINS.has(emailHost)) return false;

  try {
    const parsed = new URL(websiteUrl);
    const siteHost = parsed.hostname.trim().toLowerCase().replace(/^www\./, "");
    if (!siteHost) return false;
    return emailHost === siteHost || emailHost.endsWith(`.${siteHost}`);
  } catch {
    return false;
  }
}

export const ModerationActionSchema = z.object({
  entityType: z.enum(["review", "company_submission", "correction", "review_reply"]),
  id: z.string().trim().min(3).max(64),
  action: z.enum(["approve", "reject"]),
  bookingVerified: z.boolean().optional(),
  operatorReply: z.string().trim().max(1500).optional(),
  editedReplyBody: z.string().trim().max(1500).optional(),
  verifiedRegistrations: z.boolean().optional(),
  moderatorNote: z.string().trim().max(1000).optional(),
});
export type ModerationActionInput = z.infer<typeof ModerationActionSchema>;

export function slugifyCompanyName(brandName: string, existingSlugs: Set<string>): string {
  const base = brandName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  const root = base.length >= 2 ? base : "nepal-operator";
  if (!existingSlugs.has(root)) {
    return root;
  }

  let suffix = 2;
  while (existingSlugs.has(`${root}-${suffix}`)) {
    suffix += 1;
  }
  return `${root}-${suffix}`;
}

export const BLOG_CATEGORIES = [
  "Pricing & Costs",
  "Verification & Safety",
  "Industry Analysis",
  "Permits & Routes",
  "Seasonal Briefings",
] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

function isSafeCoverImageUrl(value: string): boolean {
  if (!value) return true;
  if (value.startsWith("/images/")) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export const BlogPostUpsertSchema = z.object({
  id: z.string().trim().min(3).max(64).optional(),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .min(3, "Slug must be at least 3 characters")
    .max(90, "Slug must be 90 characters or fewer")
    .optional()
    .or(z.literal("")),
  title: z.string().trim().min(5, "Title must be at least 5 characters").max(160),
  excerpt: z.string().trim().min(20, "Excerpt must be at least 20 characters").max(360),
  bodyMarkdown: z
    .string()
    .trim()
    .min(80, "Article body must be at least 80 characters")
    .max(25000, "Article body must be 25,000 characters or fewer"),
  category: z.enum(BLOG_CATEGORIES),
  authorName: z.string().trim().min(2).max(80).default("TCN Editorial Research"),
  tags: z.array(z.string().trim().min(1).max(40)).max(8).default([]),
  relatedRouteSlug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]+$/)
    .nullable()
    .optional()
    .or(z.literal("")),
  coverImageUrl: z
    .string()
    .trim()
    .refine(isSafeCoverImageUrl, "Cover image must be an /images/... path or https:// URL")
    .nullable()
    .optional()
    .or(z.literal("")),
  status: z.enum(["draft", "published"]).default("draft"),
});
export type BlogPostUpsertInput = z.infer<typeof BlogPostUpsertSchema>;

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown
    .replace(/[#*`>|_\-\[\]()]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

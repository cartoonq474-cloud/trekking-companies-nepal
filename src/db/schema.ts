import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
  primaryKey,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const epistemicStateEnum = pgEnum("epistemic_state", [
  "verified",
  "company_disclosed",
  "not_publicly_documented",
  "not_applicable",
  "disputed_under_review",
]);

export const confidenceLevelEnum = pgEnum("confidence_level", ["high", "medium", "low"]);

export const profileTierEnum = pgEnum("profile_tier", ["tier1_registry", "tier2_audited"]);

export const operatorRoleEnum = pgEnum("operator_role", [
  "direct_nepal_operator",
  "intl_own_nepal_ops",
  "intl_reseller_dmc",
]);

export const budgetTierEnum = pgEnum("budget_tier", ["budget", "mid_range", "premium", "luxury"]);

export const lodgeTierEnum = pgEnum("lodge_tier", [
  "standard_teahouse",
  "upgraded_teahouse",
  "true_luxury_lodge",
]);

export const pricingTransparencyEnum = pgEnum("pricing_transparency", [
  "published_itemized",
  "published_summary",
  "quote_only",
]);

export const sourceTypeEnum = pgEnum("source_type", [
  "official_registry",
  "company_website",
  "direct_questionnaire",
  "mystery_shopper",
  "local_field_check",
  "third_party_record",
]);

/* 1. Locations & Regions */
export const locations = pgTable("locations", {
  id: text("id").primaryKey(),
  city: text("city").notNull(),
  neighborhood: text("neighborhood"),
  country: text("country").notNull(),
});

export const regions = pgTable("regions", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  protectedAreaName: text("protected_area_name").notNull(),
  permitAuthority: text("permit_authority").notNull(),
});

/* 2. Routes (canonical reference baselines) */
export const routes = pgTable("routes", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  regionId: text("region_id")
    .notNull()
    .references(() => regions.id),
  typicalDays: integer("typical_days").notNull(),
  maxAltitudeM: integer("max_altitude_m").notNull(),
  wmsMinDays: integer("wms_min_days").notNull(),
  wmsMinRestDays: integer("wms_min_rest_days").notNull(),
  restrictedArea: boolean("restricted_area").notNull().default(false),
  soloRapAllowed: boolean("solo_rap_allowed").notNull().default(true),
  intlPermitUsd: integer("intl_permit_usd").notNull(),
  saarcPermitUsd: integer("saarc_permit_usd").notNull(),
  baselineTrailExtrasUsd: integer("baseline_trail_extras_usd").notNull(),
  allowanceVersion: text("allowance_version").notNull(),
});

/* 3. Credential Authorities & Primary Evidence Sources */
export const credentialAuthorities = pgTable("credential_authorities", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  shortName: text("short_name").notNull(),
  jurisdiction: text("jurisdiction").notNull(),
  officialUrl: text("official_url").notNull(),
  lookupNotes: text("lookup_notes"),
});

export const sources = pgTable("sources", {
  id: text("id").primaryKey(),
  sourceType: sourceTypeEnum("source_type").notNull(),
  title: text("title").notNull(),
  sourceUrl: text("source_url"),
  archiveSnapshotPath: text("archive_snapshot_path"),
  capturedAt: text("captured_at").notNull(),
  notes: text("notes"),
});

/* 4. Canonical Trekking Companies */
export const companies = pgTable(
  "companies",
  {
    id: text("id").primaryKey(), // immutable canonical ID e.g. tcn:org:himalayan-crest
    slug: text("slug").notNull().unique(),
    brandName: text("brand_name").notNull(),
    legalName: text("legal_name"),
    aliasNames: jsonb("alias_names").$type<string[]>().notNull().default([]),
    profileTier: profileTierEnum("profile_tier").notNull().default("tier2_audited"),
    operatorRole: operatorRoleEnum("operator_role").notNull(),
    foundedYear: integer("founded_year"),
    hqLocationId: text("hq_location_id")
      .notNull()
      .references(() => locations.id),
    officeAddress: text("office_address"),
    officeVerifiedStatus: epistemicStateEnum("office_verified_status")
      .notNull()
      .default("not_publicly_documented"),
    websiteUrl: text("website_url").notNull(),
    budgetTier: budgetTierEnum("budget_tier").notNull(),
    lodgeTier: lodgeTierEnum("lodge_tier").notNull().default("standard_teahouse"),
    femaleGuideStatus: epistemicStateEnum("female_guide_status")
      .notNull()
      .default("not_publicly_documented"),
    womenLed: boolean("women_led").notNull().default(false),
    privateAvailable: boolean("private_available").notNull().default(true),
    smallGroupAvailable: boolean("small_group_available").notNull().default(false),
    groupSizeMin: integer("group_size_min"),
    groupSizeMax: integer("group_size_max"),
    heliSupportStatus: epistemicStateEnum("heli_support_status")
      .notNull()
      .default("not_publicly_documented"),
    pricingTransparency: pricingTransparencyEnum("pricing_transparency").notNull(),
    completenessPct: integer("completeness_pct").notNull().default(0),
    indexable: boolean("indexable").notNull().default(false),
    lastFullAuditAt: text("last_full_audit_at").notNull(),
    editorialSummary: text("editorial_summary").notNull(),
    strengths: jsonb("strengths").$type<string[]>().notNull().default([]),
    limitations: jsonb("limitations").$type<string[]>().notNull().default([]),
    bestSuitedFor: jsonb("best_suited_for").$type<string[]>().notNull().default([]),
    notIdealFor: jsonb("not_ideal_for").$type<string[]>().notNull().default([]),
    externalLinks: jsonb("external_links")
      .$type<Array<{ label: string; url: string }>>()
      .notNull()
      .default([]),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("companies_slug_idx").on(table.slug)]
);

/* 5. Rebrand / Slug Redirect History */
export const companySlugRedirects = pgTable("company_slug_redirects", {
  oldSlug: text("old_slug").primaryKey(),
  companyId: text("company_id")
    .notNull()
    .references(() => companies.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* 6. Company Credentials (Graph Edges) */
export const companyCredentials = pgTable(
  "company_credentials",
  {
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    authorityId: text("authority_id")
      .notNull()
      .references(() => credentialAuthorities.id),
    regNumber: text("reg_number"),
    epistemicState: epistemicStateEnum("epistemic_state").notNull(),
    sourceId: text("source_id")
      .notNull()
      .references(() => sources.id),
    verifiedAt: text("verified_at").notNull(),
    notes: text("notes"),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.authorityId] })]
);

/* 7. Route & Taxonomy Edges */
export const companyRouteEdges = pgTable(
  "company_route_edges",
  {
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    routeId: text("route_id")
      .notNull()
      .references(() => routes.id),
    focusLevel: text("focus_level").notNull().default("primary"),
    epistemicState: epistemicStateEnum("epistemic_state").notNull(),
    sourceId: text("source_id")
      .notNull()
      .references(() => sources.id),
    verifiedAt: text("verified_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.routeId] })]
);

export const companyTaxonomyEdges = pgTable(
  "company_taxonomy_edges",
  {
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    taxonomyType: text("taxonomy_type").notNull(), // specialization | traveler_segment
    taxonomySlug: text("taxonomy_slug").notNull(),
    epistemicState: epistemicStateEnum("epistemic_state").notNull(),
    sourceId: text("source_id")
      .notNull()
      .references(() => sources.id),
    verifiedAt: text("verified_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.taxonomyType, table.taxonomySlug] })]
);

/* 8. Benchmark Packages (14-Point Inclusion Matrix + Normalized All-In USD) */
export const benchmarkPackages = pgTable("benchmark_packages", {
  id: text("id").primaryKey(),
  companyId: text("company_id")
    .notNull()
    .references(() => companies.id),
  routeId: text("route_id")
    .notNull()
    .references(() => routes.id),
  seasonYear: text("season_year").notNull(),
  packageName: text("package_name").notNull(),
  advertisedPriceUsd: integer("advertised_price_usd").notNull(),
  pricingBasis: text("pricing_basis").notNull(), // group_per_person | 2pax_private | solo_private
  durationDays: integer("duration_days").notNull(),
  acclimatizationDays: integer("acclimatization_days").notNull(),
  singleSupplementUsd: integer("single_supplement_usd"),
  lodgeTier: lodgeTierEnum("lodge_tier").notNull(),
  inclusionsJson: jsonb("inclusions_json").$type<Record<string, string>>().notNull(),
  porterRatio: text("porter_ratio"),
  weatherDelayPolicyNote: text("weather_delay_policy_note"),
  normalizedAllInUsd: integer("normalized_all_in_usd").notNull(),
  normalizationBreakdownJson: jsonb("normalization_breakdown_json").notNull(),
  sourceId: text("source_id")
    .notNull()
    .references(() => sources.id),
  verifiedAt: text("verified_at").notNull(),
});

/* 9. Sourced EAV Claims Ledger */
export const companyClaimsEav = pgTable(
  "company_claims_eav",
  {
    companyId: text("company_id")
      .notNull()
      .references(() => companies.id),
    attributeKey: text("attribute_key").notNull(),
    label: text("label").notNull(),
    valueText: text("value_text").notNull(),
    epistemicState: epistemicStateEnum("epistemic_state").notNull(),
    confidenceLevel: confidenceLevelEnum("confidence_level").notNull().default("high"),
    sourceId: text("source_id")
      .notNull()
      .references(() => sources.id),
    verifiedAt: text("verified_at").notNull(),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.attributeKey] })]
);

/* 10. Right-of-Reply & Corrections Queue (+ Phase 2/3 Readiness Tables) */
export const correctionRequests = pgTable("correction_requests", {
  id: text("id").primaryKey(),
  companyName: text("company_name").notNull(),
  affectedField: text("affected_field").notNull(),
  proposedCorrection: text("proposed_correction").notNull(),
  evidenceUrl: text("evidence_url").notNull(),
  submitterRole: text("submitter_role").notNull(),
  contactEmail: text("contact_email").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditObservations = pgTable("audit_observations", {
  id: text("id").primaryKey(),
  companyId: text("company_id")
    .notNull()
    .references(() => companies.id),
  auditType: text("audit_type").notNull(), // mystery_shopper | seasonal_snapshot
  scenario: text("scenario").notNull(),
  responseHours: integer("response_hours"),
  findingsJson: jsonb("findings_json").notNull(),
  observedAt: text("observed_at").notNull(),
});

export const evaluationScorecards = pgTable("evaluation_scorecards", {
  id: text("id").primaryKey(),
  companyId: text("company_id")
    .notNull()
    .references(() => companies.id),
  rubricVersion: text("rubric_version").notNull(),
  completenessPct: integer("completeness_pct").notNull(),
  eligibleForScore: boolean("eligible_for_score").notNull(),
  compositeScore: integer("composite_score"),
  confidenceBand: text("confidence_band").notNull(),
  pillarScoresJson: jsonb("pillar_scores_json").notNull(),
  publishedAt: text("published_at").notNull(),
});

/* 11. Moderated Traveler Reviews (strictly pending until quality-rater approval) */
export interface ReviewSubRatings {
  guideQuality: number | null;
  safetyAltitude: number | null;
  priceTransparency: number | null;
  porterWelfare: number | null;
  communication: number | null;
}

export const travelerReviews = pgTable("traveler_reviews", {
  id: text("id").primaryKey(),
  companySlug: text("company_slug"),
  companyName: text("company_name").notNull(),
  routeSlug: text("route_slug"),
  routeName: text("route_name").notNull(),
  tripMonth: integer("trip_month").notNull(),
  tripYear: integer("trip_year").notNull(),
  pricePaidUsd: integer("price_paid_usd"),
  overallRating: integer("overall_rating").notNull(),
  subRatingsJson: jsonb("sub_ratings_json").$type<ReviewSubRatings>().notNull(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  reviewerName: text("reviewer_name").notNull(),
  isAnonymous: boolean("is_anonymous").notNull().default(false),
  reviewerCountry: text("reviewer_country").notNull(),
  reviewerEmail: text("reviewer_email").notNull(),
  verificationNote: text("verification_note"),
  photoUrlsJson: jsonb("photo_urls_json").$type<string[]>().notNull().default([]),
  bookingVerified: boolean("booking_verified").notNull().default(false),
  helpfulCount: integer("helpful_count").notNull().default(0),
  operatorReply: text("operator_reply"),
  operatorReplyAuthor: text("operator_reply_author"),
  operatorReplyRole: text("operator_reply_role"),
  operatorRepliedAt: timestamp("operator_replied_at"),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  moderatorNote: text("moderator_note"),
  moderatedAt: timestamp("moderated_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* 12. Moderated Company Listing Submissions (auto-publish on approval with generated slug) */
export interface SubmittedRegistration {
  authorityId: string;
  regNumber?: string;
  url?: string;
}

export const companySubmissions = pgTable(
  "company_submissions",
  {
    id: text("id").primaryKey(),
    slug: text("slug"),
    brandName: text("brand_name").notNull(),
    legalName: text("legal_name"),
    websiteUrl: text("website_url").notNull(),
    foundedYear: integer("founded_year"),
    hqCity: text("hq_city").notNull(),
    hqCountry: text("hq_country").notNull(),
    officeAddress: text("office_address"),
    operatorRole: text("operator_role").notNull(),
    registrationsJson: jsonb("registrations_json")
      .$type<SubmittedRegistration[]>()
      .notNull()
      .default([]),
    routeSlugsJson: jsonb("route_slugs_json").$type<string[]>().notNull().default([]),
    pricingUrl: text("pricing_url"),
    womenLed: boolean("women_led").notNull().default(false),
    privateAvailable: boolean("private_available").notNull().default(true),
    smallGroupAvailable: boolean("small_group_available").notNull().default(true),
    editorialSummary: text("editorial_summary"),
    submitterName: text("submitter_name").notNull(),
    submitterRole: text("submitter_role").notNull(),
    submitterEmail: text("submitter_email").notNull(),
    notes: text("notes"),
    verifiedRegistrations: boolean("verified_registrations").notNull().default(false),
    status: text("status").notNull().default("pending"), // pending | approved | rejected
    moderatorNote: text("moderator_note"),
    moderatedAt: timestamp("moderated_at"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("company_submissions_slug_idx").on(table.slug)]
);

/* 13. Moderated Official Operator Review Replies (strictly pending until quality-rater approval) */
export const reviewReplies = pgTable("review_replies", {
  id: text("id").primaryKey(),
  reviewId: text("review_id").notNull(),
  companySlug: text("company_slug"),
  companyName: text("company_name").notNull(),
  responderName: text("responder_name").notNull(),
  responderRole: text("responder_role").notNull(),
  responderEmail: text("responder_email").notNull(),
  domainMatchesWebsite: boolean("domain_matches_website").notNull().default(false),
  replyBody: text("reply_body").notNull(),
  verificationNote: text("verification_note"),
  status: text("status").notNull().default("pending"), // pending | approved | rejected
  moderatorNote: text("moderator_note"),
  moderatedAt: timestamp("moderated_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* 14. Editorial Blog & Industry Briefings (CMS managed inside /admin/moderation/) */
export const blogPosts = pgTable("blog_posts", {
  id: text("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  bodyMarkdown: text("body_markdown").notNull(),
  category: text("category").notNull(),
  authorName: text("author_name").notNull().default("TCN Editorial Research"),
  tagsJson: jsonb("tags_json").$type<string[]>().notNull().default([]),
  relatedRouteSlug: text("related_route_slug"),
  coverImageUrl: text("cover_image_url"),
  readingMinutes: integer("reading_minutes").notNull().default(4),
  status: text("status").notNull().default("draft"), // draft | published
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

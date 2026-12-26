import { describe, expect, it } from "vitest";
import {
  computeReviewSummary,
  mapApprovedSubmissionToCompany,
  type PublicTravelerReview,
} from "@/lib/data/liveData";
import { loadDataset } from "@/lib/data/repository";
import { buildCompanyProfileGraph } from "@/lib/schema/jsonLd";
import {
  createAdminSessionToken,
  verifyAdminPassphrase,
  verifyAdminSessionToken,
} from "@/lib/security/adminAuth";
import {
  CompanySubmissionSchema,
  doesEmailMatchCompanyDomain,
  ReviewReplySubmitSchema,
  slugifyCompanyName,
  TravelerReviewSubmitSchema,
} from "@/lib/validation/schemas";

describe("Traveler reviews & company submissions validation", () => {
  it("accepts a valid review submission and rejects short stories or missing consent", () => {
    const valid = TravelerReviewSubmitSchema.safeParse({
      companySlug: "nepal-hiking-team",
      companyName: "Nepal Hiking Team",
      routeSlug: "everest-base-camp",
      routeName: "Everest Base Camp Trek",
      tripMonth: 10,
      tripYear: 2026,
      pricePaidUsd: 1490,
      overallRating: 5,
      subRatings: {
        guideQuality: 5,
        safetyAltitude: 5,
        priceTransparency: 4,
        porterWelfare: null,
        communication: 5,
      },
      title: "Well-paced acclimatization and clear pricing",
      body: "Our guide kept a conservative pace through Namche and Dingboche and checked oxygen saturation every evening. There were zero surprise trail fees.",
      reviewerName: "Alex R.",
      isAnonymous: false,
      reviewerCountry: "Australia",
      reviewerEmail: "alex@example.com",
      verificationNote: "Permit ref kept private",
      agreedHonest: true,
    });
    expect(valid.success).toBe(true);

    const shortBody = TravelerReviewSubmitSchema.safeParse({
      companyName: "Nepal Hiking Team",
      routeName: "EBC",
      tripMonth: 10,
      tripYear: 2026,
      overallRating: 5,
      subRatings: {
        guideQuality: null,
        safetyAltitude: null,
        priceTransparency: null,
        porterWelfare: null,
        communication: null,
      },
      title: "Great",
      body: "Too short.",
      reviewerName: "Alex",
      reviewerCountry: "UK",
      reviewerEmail: "alex@example.com",
      agreedHonest: true,
    });
    expect(shortBody.success).toBe(false);

    const noConsent = TravelerReviewSubmitSchema.safeParse({
      companyName: "Nepal Hiking Team",
      routeName: "Everest Base Camp Trek",
      tripMonth: 10,
      tripYear: 2026,
      overallRating: 5,
      subRatings: {
        guideQuality: null,
        safetyAltitude: null,
        priceTransparency: null,
        porterWelfare: null,
        communication: null,
      },
      title: "Solid experience",
      body: "Long enough review body explaining guide communication, permits, and lodge arrangements on the trail.",
      reviewerName: "Alex",
      reviewerCountry: "UK",
      reviewerEmail: "alex@example.com",
      agreedHonest: false,
    });
    expect(noConsent.success).toBe(false);
  });

  it("validates company listing submissions and handles slug collisions", () => {
    const valid = CompanySubmissionSchema.safeParse({
      brandName: "Example Sherpa Trails",
      websiteUrl: "https://example.com",
      foundedYear: 2016,
      hqCity: "Kathmandu",
      hqCountry: "Nepal",
      operatorRole: "direct_nepal_operator",
      registrations: [{ authorityId: "taan", regNumber: "1234" }],
      routeSlugs: ["everest-base-camp"],
      submitterName: "Pema Sherpa",
      submitterRole: "owner_director",
      submitterEmail: "owner@example.com",
    });
    expect(valid.success).toBe(true);

    const missingRoute = CompanySubmissionSchema.safeParse({
      brandName: "Example Sherpa Trails",
      websiteUrl: "https://example.com",
      hqCity: "Kathmandu",
      hqCountry: "Nepal",
      operatorRole: "direct_nepal_operator",
      routeSlugs: [],
      submitterName: "Pema Sherpa",
      submitterRole: "owner_director",
      submitterEmail: "owner@example.com",
    });
    expect(missingRoute.success).toBe(false);

    const taken = new Set(["example-sherpa-trails", "example-sherpa-trails-2"]);
    expect(slugifyCompanyName("Example Sherpa Trails", taken)).toBe("example-sherpa-trails-3");
    expect(slugifyCompanyName("Himalaya & Peaks!", new Set())).toBe("himalaya-and-peaks");
  });

  it("maps an approved submission into an EnrichedCompany with honest epistemic states", () => {
    const dataset = loadDataset();
    const mapped = mapApprovedSubmissionToCompany(
      {
        id: "TCN-ADD-TEST0001",
        slug: "test-alpine-operator",
        brandName: "Test Alpine Operator",
        legalName: "Test Alpine Operator Pvt. Ltd.",
        websiteUrl: "https://example.com",
        foundedYear: 2018,
        hqCity: "Pokhara",
        hqCountry: "Nepal",
        officeAddress: "Lakeside, Pokhara",
        operatorRole: "direct_nepal_operator",
        registrationsJson: [{ authorityId: "taan-pokhara", regNumber: "456" }],
        routeSlugsJson: ["annapurna-base-camp"],
        pricingUrl: null,
        womenLed: true,
        privateAvailable: true,
        smallGroupAvailable: true,
        editorialSummary: null,
        verifiedRegistrations: false,
        moderatedAt: new Date("2026-12-26T10:00:00Z"),
        createdAt: new Date("2026-12-26T09:00:00Z"),
      },
      dataset.routeMap,
      dataset.authorityMap
    );

    expect(mapped.slug).toBe("test-alpine-operator");
    expect(mapped.indexable).toBe(true);
    expect(mapped.packages).toEqual([]);
    expect(mapped.credentials[0]?.epistemicState).toBe("company_disclosed");
    expect(mapped.taanStatus).toBe("company_disclosed");
  });

  it("computes review summaries ignoring N/A sub-ratings", () => {
    const sample: PublicTravelerReview[] = [
      {
        id: "TCN-REV-1",
        companySlug: "nepal-hiking-team",
        companyName: "Nepal Hiking Team",
        routeSlug: "everest-base-camp",
        routeName: "Everest Base Camp Trek",
        tripMonth: 10,
        tripYear: 2026,
        pricePaidUsd: 1500,
        overallRating: 5,
        subRatings: {
          guideQuality: 5,
          safetyAltitude: 4,
          priceTransparency: 5,
          porterWelfare: null,
          communication: 5,
        },
        title: "Strong guide support",
        body: "Very clear itinerary and daily briefings throughout the Khumbu trek.",
        displayName: "Sam",
        isAnonymous: false,
        reviewerCountry: "USA",
        bookingVerified: true,
        helpfulCount: 2,
        operatorReply: null,
        operatorReplyAuthor: null,
        operatorReplyRole: null,
        operatorRepliedAt: null,
        createdAt: "2026-12-26T00:00:00.000Z",
      },
      {
        id: "TCN-REV-2",
        companySlug: "nepal-hiking-team",
        companyName: "Nepal Hiking Team",
        routeSlug: "everest-base-camp",
        routeName: "Everest Base Camp Trek",
        tripMonth: 4,
        tripYear: 2026,
        pricePaidUsd: 1400,
        overallRating: 4,
        subRatings: {
          guideQuality: 4,
          safetyAltitude: 4,
          priceTransparency: 3,
          porterWelfare: 5,
          communication: 4,
        },
        title: "Good overall trip",
        body: "Everything ran smoothly except extra hot shower charges on the trail.",
        displayName: "Anonymous trekker",
        isAnonymous: true,
        reviewerCountry: "Canada",
        bookingVerified: false,
        helpfulCount: 0,
        operatorReply: null,
        operatorReplyAuthor: null,
        operatorReplyRole: null,
        operatorRepliedAt: null,
        createdAt: "2026-12-25T00:00:00.000Z",
      },
    ];

    const summary = computeReviewSummary(sample);
    expect(summary.count).toBe(2);
    expect(summary.avgRating).toBe(4.5);
    expect(summary.bookingVerifiedCount).toBe(1);
    expect(summary.subAverages.porterWelfare).toBe(5);
    expect(summary.subAverages.priceTransparency).toBe(4);
  });

  it("emits AggregateRating JSON-LD strictly when reviewCount >= 3", () => {
    const company = loadDataset().companies[0];

    for (const count of [0, 1, 2]) {
      const json = JSON.stringify(
        buildCompanyProfileGraph(
          company,
          company.verifiedCredentialLabels,
          count === 0 ? null : { ratingValue: 4.8, reviewCount: count }
        )
      );
      expect(json.includes("AggregateRating")).toBe(false);
    }

    const withThree = buildCompanyProfileGraph(company, company.verifiedCredentialLabels, {
      ratingValue: 4.67,
      reviewCount: 3,
    });
    const agency = withThree["@graph"].find(
      (node) => (node as { "@type"?: string })["@type"] === "TravelAgency"
    ) as { aggregateRating?: { "@type": string; ratingValue: number; reviewCount: number } };
    expect(agency.aggregateRating).toEqual({
      "@type": "AggregateRating",
      ratingValue: 4.67,
      reviewCount: 3,
      bestRating: 5,
      worstRating: 1,
    });
  });

  it("verifies admin passphrase and signed HMAC session tokens", () => {
    const secret = "test-moderation-secret-123456";
    expect(verifyAdminPassphrase(secret, secret)).toBe(true);
    expect(verifyAdminPassphrase("wrong-passphrase", secret)).toBe(false);

    const nowMs = Date.UTC(2026, 11, 26, 12, 0, 0);
    const token = createAdminSessionToken(secret, nowMs);
    expect(verifyAdminSessionToken(token, secret, nowMs + 1000)).toBe(true);
    expect(verifyAdminSessionToken(`${token.slice(0, -1)}0`, secret, nowMs + 1000)).toBe(false);
    expect(verifyAdminSessionToken(token, secret, nowMs + 13 * 60 * 60 * 1000)).toBe(false);
  });

  it("validates official operator review reply submissions and matches company domains", () => {
    const valid = ReviewReplySubmitSchema.safeParse({
      reviewId: "TCN-REV-1234ABCD",
      responderName: "Hari Gurung",
      responderRole: "Managing Director",
      responderEmail: "info@accessnepaltour.com",
      replyBody: "Thank you for trekking with our team! We appreciate your detailed note on Namche pacing.",
      agreedRepresentative: true,
    });
    expect(valid.success).toBe(true);

    const tooShort = ReviewReplySubmitSchema.safeParse({
      reviewId: "TCN-REV-1234ABCD",
      responderName: "Hari",
      responderRole: "Director",
      responderEmail: "info@accessnepaltour.com",
      replyBody: "Thanks!",
      agreedRepresentative: true,
    });
    expect(tooShort.success).toBe(false);

    const noConsent = ReviewReplySubmitSchema.safeParse({
      reviewId: "TCN-REV-1234ABCD",
      responderName: "Hari Gurung",
      responderRole: "Director",
      responderEmail: "info@accessnepaltour.com",
      replyBody: "Thank you for your thoughtful feedback about our Everest Base Camp trek team.",
      agreedRepresentative: false,
    });
    expect(noConsent.success).toBe(false);

    expect(
      doesEmailMatchCompanyDomain("info@accessnepaltour.com", "https://www.accessnepaltour.com/")
    ).toBe(true);
    expect(
      doesEmailMatchCompanyDomain("team@ops.accessnepaltour.com", "https://accessnepaltour.com")
    ).toBe(true);
    expect(
      doesEmailMatchCompanyDomain("accessnepal@gmail.com", "https://accessnepaltour.com/")
    ).toBe(false);
    expect(
      doesEmailMatchCompanyDomain("info@otheragency.com", "https://accessnepaltour.com/")
    ).toBe(false);
  });
});

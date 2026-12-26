import { describe, expect, it } from "vitest";
import {
  buildBestHubGraph,
  buildCompanyProfileGraph,
  buildGlobalOrgGraph,
  buildGuideArticleGraph,
  buildMatchupArticleGraph,
  buildResearchDatasetGraph,
} from "../jsonLd";
import type { CompanyRecord } from "@/lib/validation/schemas";

const MOCK_COMPANY: CompanyRecord = {
  isFictionalPrototype: true,
  id: "tcn:org:test-co",
  slug: "test-co",
  brandName: "Test Trek Co",
  legalName: "Test Trek Pvt. Ltd.",
  aliasNames: [],
  profileTier: "tier2_audited",
  operatorRole: "direct_nepal_operator",
  foundedYear: 2012,
  hqCity: "Kathmandu",
  hqNeighborhood: "Thamel",
  hqCountry: "NP",
  officeAddress: "Thamel, Kathmandu",
  officeVerifiedStatus: "verified",
  websiteUrl: "https://example.com",
  budgetTier: "mid_range",
  lodgeTier: "standard_teahouse",
  femaleGuideStatus: "not_publicly_documented",
  womenLed: false,
  privateAvailable: true,
  smallGroupAvailable: true,
  groupSizeMin: 2,
  groupSizeMax: 10,
  heliSupportStatus: "company_disclosed",
  pricingTransparency: "published_itemized",
  completenessPct: 86,
  indexable: true,
  lastFullAuditAt: "2026-12-20",
  editorialSummary:
    "Test Trek Co is a fictional prototype trekking company used solely to validate schema structure.",
  strengths: ["Itemized pricing"],
  limitations: ["No luxury lodge option"],
  bestSuitedFor: ["Mid-range trekkers"],
  notIdealFor: ["Luxury lodge seekers"],
  routeSlugs: ["everest-base-camp"],
  specializations: ["private-trekking"],
  travelerSegments: ["beginners"],
  disclosedGroundPartner: null,
  credentials: [
    {
      authorityId: "taan",
      regNumber: "DEMO-001",
      epistemicState: "verified",
      sourceId: "src-demo",
      verifiedAt: "2026-12-20",
    },
  ],
  claims: [
    {
      attributeKey: "porter_max_weight",
      label: "Porter weight limit",
      valueText: "20 kg",
      epistemicState: "company_disclosed",
      confidenceLevel: "medium",
      sourceId: "src-demo",
      verifiedAt: "2026-12-20",
    },
  ],
  externalLinks: [],
};

describe("Linked JSON-LD @graph builder guardrails", () => {
  it("never emits AggregateRating or Review schema across any page archetype", () => {
    const graphs = [
      buildGlobalOrgGraph(),
      buildCompanyProfileGraph(MOCK_COMPANY, ["TAAN"]),
      buildBestHubGraph("Best EBC Trekking Companies", "/best/everest-base-camp/", [MOCK_COMPANY], [
        { question: "How do we verify?", answer: "Check official TAAN and OCR records." },
      ]),
      buildResearchDatasetGraph({
        slug: "everest-base-camp-price-index",
        title: "TCN EBC Price Index",
        description: "Prototype normalized EBC dataset.",
        datePublished: "2026-12-20",
        dateModified: "2026-12-20",
        variableMeasured: ["advertised_price_usd", "normalized_all_in_usd"],
      }),
      buildGuideArticleGraph({
        slug: "lukla-flight-delay-ramechhap-policy",
        title: "Lukla Flight Delay & Ramechhap Transfer Policy Guide",
        description: "Six written agency clauses to verify before paying an EBC deposit.",
        datePublished: "2026-12-25",
        dateModified: "2026-12-25",
        faqs: [
          { question: "Are Ramechhap transfers included?", answer: "Not always; check before booking." },
        ],
      }),
      buildMatchupArticleGraph({
        slug: "g-adventures-vs-nepal-hiking-team",
        title: "G Adventures vs. Nepal Hiking Team",
        description: "Direct local value vs. global small-group brand.",
        datePublished: "2026-12-25",
        dateModified: "2026-12-25",
        faqs: [
          { question: "Which includes trail meals?", answer: "Nepal Hiking Team bundles trail meals." },
        ],
      }),
    ];

    for (const g of graphs) {
      const serialized = JSON.stringify(g);
      expect(serialized).not.toContain("AggregateRating");
      expect(serialized).not.toContain('"@type":"Review"');
      expect(serialized).toContain('"@graph"');
    }
  });

  it("emits linked Article, WebPage, BreadcrumbList, and optional FAQPage for guide pages", () => {
    const guide = buildGuideArticleGraph({
      slug: "helicopter-rescue-scam-protection",
      title: "Helicopter Rescue Scam Protection",
      description: "How to verify operator evacuation protocols.",
      datePublished: "2026-12-25",
      dateModified: "2026-12-25",
      faqs: [{ question: "Should I share my policy limit?", answer: "No." }],
    });

    const types = guide["@graph"].map((node) => node["@type"]);
    expect(types).toContain("Article");
    expect(types).toContain("WebPage");
    expect(types).toContain("BreadcrumbList");
    expect(types).toContain("FAQPage");

    const article = guide["@graph"].find((node) => node["@type"] === "Article");
    expect(article).toBeDefined();
    expect(JSON.stringify(article?.publisher)).toContain("/#tcn-org");
    expect(JSON.stringify(article?.author)).toContain("/#tcn-org");

    const hub = buildGuideArticleGraph({
      slug: "",
      title: "Agency-Vetting Guides",
      description: "Buyer due diligence guides for vetting Nepal trekking operators.",
      datePublished: "2026-12-25",
      dateModified: "2026-12-25",
    });
    expect(hub["@graph"].map((node) => node["@type"])).not.toContain("FAQPage");
    const hubBreadcrumb = hub["@graph"].find((node) => node["@type"] === "BreadcrumbList") as {
      itemListElement: Array<{ item: string }>;
    };
    expect(hubBreadcrumb.itemListElement).toHaveLength(2);
    expect(hubBreadcrumb.itemListElement[1].item).toContain("/guides/");
  });

  it("emits CC BY 4.0 license and DataDownload distribution on research Dataset schema", () => {
    const graph = buildResearchDatasetGraph({
      slug: "nepal-trekking-operator-census",
      title: "Nepal Trekking Operator Census (2027)",
      description: "Census dataset.",
      datePublished: "2026-12-26",
      dateModified: "2026-12-26",
      variableMeasured: ["hq_city", "operator_role"],
      downloads: [
        {
          name: "Operators CSV",
          contentUrl: "/datasets/tcn-operators-2027.csv",
          encodingFormat: "text/csv",
        },
      ],
    });
    const datasetNode = graph["@graph"].find((n) => n["@type"] === "Dataset") as Record<
      string,
      unknown
    >;
    expect(datasetNode.license).toBe("https://creativecommons.org/licenses/by/4.0/");
    expect(JSON.stringify(datasetNode.distribution)).toContain("/datasets/tcn-operators-2027.csv");
  });
});

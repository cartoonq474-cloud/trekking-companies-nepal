import type { CompanyRecord } from "@/lib/validation/schemas";
import { getSiteUrl } from "@/lib/utils";

/**
 * Linked JSON-LD @graph builder for Trekking Companies Nepal (TCN).
 * HARD GUARDRAIL:
 * Never emit fabricated or scraped AggregateRating or Review schema types.
 * Emit AggregateRating ONLY when an operator has >= 3 human-approved reviews.
 */

export interface BreadcrumbItem {
  name: string;
  url: string;
}

export function buildBreadcrumbNode(items: BreadcrumbItem[]) {
  const siteUrl = getSiteUrl();
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: item.url.startsWith("http") ? item.url : `${siteUrl}${item.url}`,
    })),
  };
}

export function buildGlobalOrgGraph() {
  const siteUrl = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#tcn-org`,
        name: "Trekking Companies Nepal",
        alternateName: ["TCN", "TCN Research"],
        url: siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteUrl}/images/tcn-logo.png`,
          width: 979,
          height: 281,
        },
        description:
          "Nepal's independent trekking company comparison, verification and industry intelligence platform.",
        areaServed: { "@type": "Country", name: "Nepal" },
        publishingPrinciples: `${siteUrl}/methodology/`,
        correctionsPolicy: `${siteUrl}/editorial/corrections/`,
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Trekking Companies Nepal",
        publisher: { "@id": `${siteUrl}/#tcn-org` },
        potentialAction: {
          "@type": "SearchAction",
          target: `${siteUrl}/companies/?q={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export interface ReviewAggregateInput {
  ratingValue: number;
  reviewCount: number;
}

export function buildCompanyProfileGraph(
  company: CompanyRecord,
  verifiedAuthorityNames: string[],
  reviewAggregate?: ReviewAggregateInput | null
) {
  const siteUrl = getSiteUrl();
  const profileUrl = `${siteUrl}/companies/${company.slug}/`;
  const entityId = `${profileUrl}#agency`;
  const emitAggregateRating =
    reviewAggregate != null &&
    Number.isFinite(reviewAggregate.ratingValue) &&
    reviewAggregate.reviewCount >= 3;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${profileUrl}#webpage`,
        url: profileUrl,
        name: `${company.brandName} — Audited Profile & Normalized Trek Costs`,
        dateModified: company.lastFullAuditAt,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": entityId },
      },
      {
        "@type": "TravelAgency",
        "@id": entityId,
        name: company.brandName,
        ...(company.legalName ? { legalName: company.legalName } : {}),
        ...(company.aliasNames.length > 0 ? { alternateName: company.aliasNames } : {}),
        ...(company.foundedYear ? { foundingDate: String(company.foundedYear) } : {}),
        url: company.websiteUrl,
        description: company.editorialSummary,
        address: {
          "@type": "PostalAddress",
          addressLocality: company.hqCity,
          addressCountry: company.hqCountry,
          ...(company.officeAddress ? { streetAddress: company.officeAddress } : {}),
        },
        areaServed: { "@type": "Country", name: "Nepal" },
        ...(verifiedAuthorityNames.length > 0
          ? {
              memberOf: verifiedAuthorityNames.map((name) => ({
                "@type": "Organization",
                name,
              })),
            }
          : {}),
        ...(emitAggregateRating
          ? {
              aggregateRating: {
                "@type": "AggregateRating",
                ratingValue: Number(reviewAggregate.ratingValue.toFixed(2)),
                reviewCount: reviewAggregate.reviewCount,
                bestRating: 5,
                worstRating: 1,
              },
            }
          : {}),
        sameAs: [company.websiteUrl, ...company.externalLinks.map((l) => l.url)],
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Companies", url: "/companies/" },
        { name: company.brandName, url: `/companies/${company.slug}/` },
      ]),
    ],
  };
}

export function buildBestHubGraph(
  title: string,
  canonicalPath: string,
  companies: CompanyRecord[],
  faqs?: Array<{ question: string; answer: string }>
) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}${canonicalPath}`;

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      url,
      name: title,
      isPartOf: { "@id": `${siteUrl}/#website` },
      mainEntity: { "@id": `${url}#itemlist` },
    },
    {
      "@type": "ItemList",
      "@id": `${url}#itemlist`,
      numberOfItems: companies.length,
      itemListElement: companies.map((company, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        url: `${siteUrl}/companies/${company.slug}/`,
        name: company.brandName,
      })),
    },
    buildBreadcrumbNode(
      canonicalPath === "/"
        ? [{ name: "Home", url: "/" }]
        : [
            { name: "Home", url: "/" },
            { name: "Best Companies", url: "/companies/" },
            { name: title, url: canonicalPath },
          ]
    ),
  ];

  if (faqs && faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildResearchDatasetGraph(params: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  variableMeasured: string[];
  downloads?: ReadonlyArray<{ name: string; contentUrl: string; encodingFormat: string }>;
}) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/research/${params.slug}/`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Report",
        "@id": `${url}#report`,
        url,
        headline: params.title,
        description: params.description,
        datePublished: params.datePublished,
        dateModified: params.dateModified,
        publisher: { "@id": `${siteUrl}/#tcn-org` },
        author: { "@id": `${siteUrl}/#tcn-org` },
      },
      {
        "@type": "Dataset",
        "@id": `${url}#dataset`,
        name: `${params.title} Dataset`,
        description: params.description,
        url,
        creator: { "@id": `${siteUrl}/#tcn-org` },
        license: "https://creativecommons.org/licenses/by/4.0/",
        spatialCoverage: "Nepal",
        temporalCoverage: "2026/2027",
        variableMeasured: params.variableMeasured,
        measurementTechnique: "TCN 14-point normalized all-in USD package comparison methodology",
        ...(params.downloads && params.downloads.length > 0
          ? {
              distribution: params.downloads.map((d) => ({
                "@type": "DataDownload",
                name: d.name,
                encodingFormat: d.encodingFormat,
                contentUrl: d.contentUrl.startsWith("http")
                  ? d.contentUrl
                  : `${siteUrl}${d.contentUrl}`,
              })),
            }
          : {}),
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Research", url: "/research/" },
        { name: params.title, url: `/research/${params.slug}/` },
      ]),
    ],
  };
}

export function buildGuideArticleGraph(params: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  faqs?: Array<{ question: string; answer: string }>;
}) {
  const siteUrl = getSiteUrl();
  const isHub = params.slug === "";
  const canonicalPath = isHub ? "/guides/" : `/guides/${params.slug}/`;
  const url = `${siteUrl}${canonicalPath}`;
  const orgId = `${siteUrl}/#tcn-org`;

  const breadcrumbs: BreadcrumbItem[] = isHub
    ? [
        { name: "Home", url: "/" },
        { name: "Guides", url: "/guides/" },
      ]
    : [
        { name: "Home", url: "/" },
        { name: "Guides", url: "/guides/" },
        { name: params.title, url: canonicalPath },
      ];

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      url,
      headline: params.title,
      description: params.description,
      datePublished: params.datePublished,
      dateModified: params.dateModified,
      isPartOf: { "@id": `${siteUrl}/#website` },
      publisher: { "@id": orgId },
      author: { "@id": orgId },
      mainEntityOfPage: { "@id": `${url}#webpage` },
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: params.title,
      isPartOf: { "@id": `${siteUrl}/#website` },
    },
    buildBreadcrumbNode(breadcrumbs),
  ];

  if (params.faqs && params.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: params.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildMatchupArticleGraph(params: {
  slug: string;
  title: string;
  description: string;
  datePublished: string;
  dateModified: string;
  faqs?: Array<{ question: string; answer: string }>;
}) {
  const siteUrl = getSiteUrl();
  const canonicalPath = `/compare/${params.slug}/`;
  const url = `${siteUrl}${canonicalPath}`;
  const orgId = `${siteUrl}/#tcn-org`;

  const graph: Array<Record<string, unknown>> = [
    {
      "@type": "Article",
      "@id": `${url}#article`,
      url,
      headline: params.title,
      description: params.description,
      datePublished: params.datePublished,
      dateModified: params.dateModified,
      isPartOf: { "@id": `${siteUrl}/#website` },
      publisher: { "@id": orgId },
      author: { "@id": orgId },
      mainEntityOfPage: { "@id": `${url}#webpage` },
    },
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: params.title,
      isPartOf: { "@id": `${siteUrl}/#website` },
    },
    buildBreadcrumbNode([
      { name: "Home", url: "/" },
      { name: "Compare", url: "/compare/" },
      { name: params.title, url: canonicalPath },
    ]),
  ];

  if (params.faqs && params.faqs.length > 0) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: params.faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildBlogHubGraph(posts: Array<{ slug: string; title: string }>) {
  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/blog/`;
  const orgId = `${siteUrl}/#tcn-org`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${url}#blog`,
        url,
        name: "Trekking Companies Nepal — Industry Blog & Briefings",
        description:
          "Data-backed articles on Nepal trekking prices, agency verification, permit regulations, and operator comparisons.",
        publisher: { "@id": orgId },
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      {
        "@type": "ItemList",
        "@id": `${url}#itemlist`,
        numberOfItems: posts.length,
        itemListElement: posts.map((post, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: `${siteUrl}/blog/${post.slug}/`,
          name: post.title,
        })),
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Blog", url: "/blog/" },
      ]),
    ],
  };
}

export function buildBlogPostGraph(params: {
  slug: string;
  title: string;
  description: string;
  authorName: string;
  datePublished: string;
  dateModified: string;
  category: string;
}) {
  const siteUrl = getSiteUrl();
  const canonicalPath = `/blog/${params.slug}/`;
  const url = `${siteUrl}${canonicalPath}`;
  const orgId = `${siteUrl}/#tcn-org`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#post`,
        url,
        headline: params.title,
        description: params.description,
        articleSection: params.category,
        datePublished: params.datePublished,
        dateModified: params.dateModified,
        author: {
          "@type": "Organization",
          name: params.authorName,
          url: `${siteUrl}/about/`,
        },
        publisher: { "@id": orgId },
        isPartOf: { "@id": `${siteUrl}/blog/#blog` },
        mainEntityOfPage: { "@id": `${url}#webpage` },
      },
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: params.title,
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
      buildBreadcrumbNode([
        { name: "Home", url: "/" },
        { name: "Blog", url: "/blog/" },
        { name: params.title, url: canonicalPath },
      ]),
    ],
  };
}

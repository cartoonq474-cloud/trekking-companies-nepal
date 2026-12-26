import type { MetadataRoute } from "next";
import { getPublishedBlogPosts } from "@/lib/data/blogData";
import { loadDatasetWithApprovedCompanies } from "@/lib/data/liveData";
import { BEST_HUBS } from "@/lib/data/hubs";
import { CURATED_MATCHUPS } from "@/lib/data/matchups";
import { RESEARCH_STUDIES } from "@/lib/data/research";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const dataset = await loadDatasetWithApprovedCompanies();
  const blogPosts = await getPublishedBlogPosts();
  const today = "2026-12-26";

  const staticPaths = [
    "/",
    "/companies/",
    "/compare/",
    "/research/",
    ...RESEARCH_STUDIES.map((s) => `/research/${s.slug}/`),
    "/verify/",
    "/verify/how-to-verify/",
    "/tools/cost-calculator/",
    "/tools/booking-checklist/",
    "/tools/company-finder/",
    "/methodology/",
    "/about/",
    "/editorial/independence/",
    "/editorial/corrections/",
    "/editorial/privacy-terms/",
    "/reviews/",
    "/write-review/",
    "/add-company/",
    "/blog/",
    "/guides/",
    "/guides/how-to-choose-trekking-company/",
    "/guides/lukla-flight-delay-ramechhap-policy/",
    "/guides/helicopter-rescue-scam-protection/",
    "/guides/mandatory-guide-solo-manaslu-rules/",
  ];

  const companyPaths = dataset.companies
    .filter((c) => c.indexable)
    .map((c) => ({
      url: `${siteUrl}/companies/${c.slug}/`,
      lastModified: c.lastFullAuditAt,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    }));

  const hubPaths = BEST_HUBS.map((h) => ({
    url: `${siteUrl}/best/${h.slug}/`,
    lastModified: today,
    changeFrequency: "monthly" as const,
    priority: 0.85,
  }));

  const matchupPaths = CURATED_MATCHUPS.map((m) => ({
    url: `${siteUrl}/compare/${m.slug}/`,
    lastModified: m.updatedAt,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const blogPaths = blogPosts.map((post) => ({
    url: `${siteUrl}/blog/${post.slug}/`,
    lastModified: post.updatedAt.slice(0, 10),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  return [
    ...staticPaths.map((p) => ({
      url: `${siteUrl}${p}`,
      lastModified: today,
      changeFrequency: "weekly" as const,
      priority: p === "/" ? 1.0 : 0.7,
    })),
    ...hubPaths,
    ...matchupPaths,
    ...blogPaths,
    ...companyPaths,
  ];
}

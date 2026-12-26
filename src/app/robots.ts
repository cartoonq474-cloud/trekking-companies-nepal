import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";

/**
 * AI Crawler & Search Engine robots.txt Policy (Decision #28):
 * Explicitly ALLOW all Search/Retrieval bots AND allow training bots early
 * to build TCN entity recognition across major platforms.
 */
export default function robots(): MetadataRoute.Robots {
  const isStaging = process.env.TCN_STAGING === "true" || process.env.VERCEL_ENV === "preview";
  if (isStaging) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  const siteUrl = getSiteUrl();
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "Googlebot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "bingbot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "OAI-SearchBot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "ChatGPT-User", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "GPTBot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "PerplexityBot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "Perplexity-User", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "Claude-SearchBot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "Claude-User", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "ClaudeBot", allow: "/", disallow: ["/admin/", "/api/"] },
      { userAgent: "Google-Extended", allow: "/", disallow: ["/admin/", "/api/"] },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

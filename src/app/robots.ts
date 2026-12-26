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
      { userAgent: "*", allow: "/" },
      { userAgent: "Googlebot", allow: "/" },
      { userAgent: "bingbot", allow: "/" },
      { userAgent: "OAI-SearchBot", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "GPTBot", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "Perplexity-User", allow: "/" },
      { userAgent: "Claude-SearchBot", allow: "/" },
      { userAgent: "Claude-User", allow: "/" },
      { userAgent: "ClaudeBot", allow: "/" },
      { userAgent: "Google-Extended", allow: "/" },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

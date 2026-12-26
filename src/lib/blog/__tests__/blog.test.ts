import { describe, expect, it } from "vitest";
import { extractMarkdownToc, sanitizeMarkdownHref } from "@/lib/blog/markdown";
import { SEED_BLOG_POSTS } from "@/lib/blog/seedPosts";
import { buildBlogHubGraph, buildBlogPostGraph } from "@/lib/schema/jsonLd";
import {
  BLOG_CATEGORIES,
  BlogPostUpsertSchema,
  estimateReadingMinutes,
} from "@/lib/validation/schemas";

describe("Blog CMS, Markdown renderer & seed posts", () => {
  it("validates blog post upsert payloads and rejects unsafe cover URLs", () => {
    const valid = BlogPostUpsertSchema.safeParse({
      title: "Spring 2027 Lukla Flight Update",
      slug: "spring-2027-lukla-flight-update",
      excerpt: "Key transfer notes and flight-delay clauses for Everest Base Camp spring treks.",
      bodyMarkdown:
        "## Overview\n\nSpring departures from Kathmandu frequently divert to Manthali (Ramechhap) depending on air-traffic rules and weather conditions. Confirm transfer allowances in writing before booking.",
      category: "Seasonal Briefings",
      authorName: "TCN Editorial Research",
      tags: ["Lukla", "Everest"],
      status: "published",
    });
    expect(valid.success).toBe(true);

    const badCover = BlogPostUpsertSchema.safeParse({
      title: "Bad Cover Post",
      excerpt: "Short valid excerpt with twenty plus chars.",
      bodyMarkdown: "A".repeat(100),
      category: "Pricing & Costs",
      coverImageUrl: "javascript:alert(1)",
      status: "draft",
    });
    expect(badCover.success).toBe(false);
  });

  it("sanitizes Markdown link protocols and extracts heading TOC", () => {
    expect(sanitizeMarkdownHref("/companies/")).toBe("/companies/");
    expect(sanitizeMarkdownHref("https://www.taan.org.np/")).toBe("https://www.taan.org.np/");
    expect(sanitizeMarkdownHref("javascript:alert(1)")).toBeNull();
    expect(sanitizeMarkdownHref("data:text/html,<script>alert(1)</script>")).toBeNull();

    const toc = extractMarkdownToc("## First Section\n\nText\n\n### Sub Item\n\n## First Section");
    expect(toc).toEqual([
      { id: "first-section", text: "First Section", level: 2 },
      { id: "sub-item", text: "Sub Item", level: 3 },
      { id: "first-section-2", text: "First Section", level: 2 },
    ]);
  });

  it("ships 4 unique, valid, data-grounded seed blog posts", () => {
    expect(SEED_BLOG_POSTS.length).toBe(4);
    const slugs = new Set(SEED_BLOG_POSTS.map((p) => p.slug));
    expect(slugs.size).toBe(4);

    for (const post of SEED_BLOG_POSTS) {
      expect(BLOG_CATEGORIES).toContain(post.category);
      expect(post.bodyMarkdown).toContain("|");
      expect(post.readingMinutes).toBeGreaterThanOrEqual(1);
      expect(estimateReadingMinutes(post.bodyMarkdown)).toBe(post.readingMinutes);
    }
  });

  it("emits valid Blog and BlogPosting JSON-LD graphs", () => {
    const hub = buildBlogHubGraph([{ slug: "test-post", title: "Test Post" }]);
    const blogNode = hub["@graph"].find((n) => (n as { "@type"?: string })["@type"] === "Blog");
    expect(blogNode).toBeTruthy();

    const article = buildBlogPostGraph({
      slug: "test-post",
      title: "Test Post",
      description: "Test description for blog posting schema.",
      authorName: "TCN Editorial Research",
      datePublished: "2026-12-26",
      dateModified: "2026-12-26",
      category: "Pricing & Costs",
    });
    const postNode = article["@graph"].find(
      (n) => (n as { "@type"?: string })["@type"] === "BlogPosting"
    );
    expect(postNode).toBeTruthy();
  });
});

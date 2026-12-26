import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { SEED_BLOG_POSTS } from "@/lib/blog/seedPosts";

export interface PublicBlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  bodyMarkdown: string;
  category: string;
  authorName: string;
  tags: string[];
  relatedRouteSlug: string | null;
  coverImageUrl: string | null;
  readingMinutes: number;
  status: string;
  publishedAt: string;
  updatedAt: string;
}

function mapSeedToPublic(): PublicBlogPost[] {
  return SEED_BLOG_POSTS.map((p) => ({
    id: p.id,
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    bodyMarkdown: p.bodyMarkdown,
    category: p.category,
    authorName: p.authorName,
    tags: p.tags,
    relatedRouteSlug: p.relatedRouteSlug,
    coverImageUrl: p.coverImageUrl,
    readingMinutes: p.readingMinutes,
    status: "published",
    publishedAt: p.publishedAt,
    updatedAt: p.publishedAt,
  }));
}

function mapRowToPublic(row: typeof blogPosts.$inferSelect): PublicBlogPost {
  const pubDate =
    row.publishedAt instanceof Date && !Number.isNaN(row.publishedAt.getTime())
      ? row.publishedAt
      : row.createdAt instanceof Date
        ? row.createdAt
        : new Date();
  const updDate =
    row.updatedAt instanceof Date && !Number.isNaN(row.updatedAt.getTime())
      ? row.updatedAt
      : pubDate;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    bodyMarkdown: row.bodyMarkdown,
    category: row.category,
    authorName: row.authorName,
    tags: Array.isArray(row.tagsJson) ? row.tagsJson : [],
    relatedRouteSlug: row.relatedRouteSlug ?? null,
    coverImageUrl: row.coverImageUrl ?? null,
    readingMinutes: row.readingMinutes,
    status: row.status,
    publishedAt: pubDate.toISOString(),
    updatedAt: updDate.toISOString(),
  };
}

export async function getPublishedBlogPosts(options?: {
  category?: string;
  query?: string;
}): Promise<PublicBlogPost[]> {
  const db = getDb();
  let all: PublicBlogPost[];

  if (!db) {
    all = mapSeedToPublic();
  } else {
    try {
      const rows = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.status, "published"))
        .orderBy(desc(blogPosts.publishedAt), desc(blogPosts.createdAt));
      all = rows.map(mapRowToPublic);
    } catch (err) {
      console.error("[TCN blogData] Failed to load published blog posts:", err);
      all = mapSeedToPublic();
    }
  }

  let filtered = all;
  if (options?.category && options.category !== "all") {
    const catLower = options.category.trim().toLowerCase();
    filtered = filtered.filter((p) => p.category.toLowerCase() === catLower);
  }
  if (options?.query && options.query.trim().length > 0) {
    const q = options.query.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
    );
  }
  return filtered;
}

export async function getPublishedBlogPostBySlug(slug: string): Promise<PublicBlogPost | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  const db = getDb();
  if (!db) {
    return mapSeedToPublic().find((p) => p.slug === cleanSlug) ?? null;
  }

  try {
    const rows = await db
      .select()
      .from(blogPosts)
      .where(and(eq(blogPosts.slug, cleanSlug), eq(blogPosts.status, "published")))
      .limit(1);
    return rows[0] ? mapRowToPublic(rows[0]) : null;
  } catch (err) {
    console.error("[TCN blogData] Failed to load blog post:", err);
    return mapSeedToPublic().find((p) => p.slug === cleanSlug) ?? null;
  }
}

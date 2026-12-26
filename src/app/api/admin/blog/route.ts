import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { blogPosts } from "@/db/schema";
import { isAdminRequestAuthenticated } from "@/lib/security/adminAuth";
import {
  BlogPostUpsertSchema,
  estimateReadingMinutes,
  slugifyCompanyName,
} from "@/lib/validation/schemas";

export async function GET() {
  const authed = await isAdminRequestAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  try {
    const posts = await db
      .select()
      .from(blogPosts)
      .orderBy(desc(blogPosts.updatedAt), desc(blogPosts.createdAt));

    return NextResponse.json(
      {
        counts: {
          total: posts.length,
          published: posts.filter((p) => p.status === "published").length,
          drafts: posts.filter((p) => p.status === "draft").length,
        },
        posts,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[TCN Admin Blog] Failed to list posts:", err);
    return NextResponse.json({ error: "Unable to load blog posts." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const authed = await isAdminRequestAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request" }, { status: 400 });
  }

  const parsed = BlogPostUpsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid blog post payload" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  const now = new Date();
  const readingMinutes = estimateReadingMinutes(data.bodyMarkdown);
  const cleanTags = Array.from(new Set(data.tags.map((t) => t.trim()).filter(Boolean)));
  const cleanRouteSlug = data.relatedRouteSlug?.trim() || null;
  const cleanCoverUrl = data.coverImageUrl?.trim() || null;

  try {
    if (data.id) {
      const existingRows = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.id, data.id))
        .limit(1);
      const existing = existingRows[0];
      if (!existing) {
        return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
      }

      const nextSlug = data.slug?.trim() || existing.slug;
      if (nextSlug !== existing.slug) {
        const collision = await db
          .select({ id: blogPosts.id })
          .from(blogPosts)
          .where(eq(blogPosts.slug, nextSlug))
          .limit(1);
        if (collision[0] && collision[0].id !== existing.id) {
          return NextResponse.json(
            { error: `Slug "${nextSlug}" is already used by another post.` },
            { status: 409 }
          );
        }
      }

      const nextPublishedAt =
        data.status === "published"
          ? existing.publishedAt ?? now
          : existing.publishedAt;

      const updated = await db
        .update(blogPosts)
        .set({
          slug: nextSlug,
          title: data.title,
          excerpt: data.excerpt,
          bodyMarkdown: data.bodyMarkdown,
          category: data.category,
          authorName: data.authorName,
          tagsJson: cleanTags,
          relatedRouteSlug: cleanRouteSlug,
          coverImageUrl: cleanCoverUrl,
          readingMinutes,
          status: data.status,
          publishedAt: nextPublishedAt,
          updatedAt: now,
        })
        .where(eq(blogPosts.id, existing.id))
        .returning();

      revalidatePath("/blog/");
      revalidatePath(`/blog/${existing.slug}/`);
      revalidatePath(`/blog/${nextSlug}/`);
      revalidatePath("/sitemap.xml");

      return NextResponse.json({ ok: true, post: updated[0] }, { status: 200 });
    }

    // Create new post
    const allSlugs = await db.select({ slug: blogPosts.slug }).from(blogPosts);
    const taken = new Set(allSlugs.map((r) => r.slug));

    let nextSlug = data.slug?.trim() || "";
    if (nextSlug) {
      if (taken.has(nextSlug)) {
        return NextResponse.json(
          { error: `Slug "${nextSlug}" is already used by another post.` },
          { status: 409 }
        );
      }
    } else {
      nextSlug = slugifyCompanyName(data.title, taken);
    }

    const postId = `TCN-POST-${randomUUID().slice(0, 8).toUpperCase()}`;
    const inserted = await db
      .insert(blogPosts)
      .values({
        id: postId,
        slug: nextSlug,
        title: data.title,
        excerpt: data.excerpt,
        bodyMarkdown: data.bodyMarkdown,
        category: data.category,
        authorName: data.authorName,
        tagsJson: cleanTags,
        relatedRouteSlug: cleanRouteSlug,
        coverImageUrl: cleanCoverUrl,
        readingMinutes,
        status: data.status,
        publishedAt: data.status === "published" ? now : null,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    revalidatePath("/blog/");
    revalidatePath(`/blog/${nextSlug}/`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, post: inserted[0] }, { status: 201 });
  } catch (err) {
    console.error("[TCN Admin Blog] Save failed:", err);
    return NextResponse.json({ error: "Unable to save blog post." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const authed = await isAdminRequestAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  const url = new URL(request.url);
  let id = url.searchParams.get("id")?.trim() ?? "";
  if (!id) {
    try {
      const body = (await request.json()) as { id?: unknown };
      if (typeof body.id === "string") id = body.id.trim();
    } catch {
      // ignore empty body
    }
  }

  if (!id) {
    return NextResponse.json({ error: "Post id is required." }, { status: 400 });
  }

  try {
    const deleted = await db
      .delete(blogPosts)
      .where(eq(blogPosts.id, id))
      .returning({ id: blogPosts.id, slug: blogPosts.slug });

    if (deleted.length === 0) {
      return NextResponse.json({ error: "Blog post not found." }, { status: 404 });
    }

    revalidatePath("/blog/");
    revalidatePath(`/blog/${deleted[0].slug}/`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ ok: true, deleted: deleted[0] }, { status: 200 });
  } catch (err) {
    console.error("[TCN Admin Blog] Delete failed:", err);
    return NextResponse.json({ error: "Unable to delete blog post." }, { status: 500 });
  }
}

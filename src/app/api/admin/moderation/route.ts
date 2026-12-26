import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { companySubmissions, correctionRequests, travelerReviews } from "@/db/schema";
import { loadDataset } from "@/lib/data/repository";
import { isAdminRequestAuthenticated } from "@/lib/security/adminAuth";
import { ModerationActionSchema, slugifyCompanyName } from "@/lib/validation/schemas";

export async function GET(request: Request) {
  const authed = await isAdminRequestAuthenticated();
  if (!authed) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "DATABASE_URL is not configured." }, { status: 503 });
  }

  const url = new URL(request.url);
  const statusFilter = url.searchParams.get("status") ?? "pending";

  try {
    const [allReviews, allSubmissions, allCorrections] = await Promise.all([
      db.select().from(travelerReviews).orderBy(desc(travelerReviews.createdAt)),
      db.select().from(companySubmissions).orderBy(desc(companySubmissions.createdAt)),
      db.select().from(correctionRequests).orderBy(desc(correctionRequests.createdAt)),
    ]);

    const matchStatus = (value: string) => {
      if (statusFilter === "all") return true;
      if (statusFilter === "approved") return value === "approved" || value === "resolved";
      return value === statusFilter;
    };

    return NextResponse.json(
      {
        counts: {
          pendingReviews: allReviews.filter((r) => r.status === "pending").length,
          pendingSubmissions: allSubmissions.filter((s) => s.status === "pending").length,
          pendingCorrections: allCorrections.filter((c) => c.status === "pending").length,
          approvedReviews: allReviews.filter((r) => r.status === "approved").length,
          approvedSubmissions: allSubmissions.filter((s) => s.status === "approved").length,
        },
        reviews: allReviews.filter((r) => matchStatus(r.status)),
        submissions: allSubmissions.filter((s) => matchStatus(s.status)),
        corrections: allCorrections.filter((c) => matchStatus(c.status)),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("[TCN Moderation] Failed to load moderation queues:", err);
    return NextResponse.json({ error: "Unable to load moderation queues." }, { status: 500 });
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

  const parsed = ModerationActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid moderation action" },
      { status: 400 }
    );
  }

  const { entityType, id, action, moderatorNote } = parsed.data;
  const now = new Date();

  try {
    if (entityType === "review") {
      const nextStatus = action === "approve" ? "approved" : "rejected";
      const updated = await db
        .update(travelerReviews)
        .set({
          status: nextStatus,
          bookingVerified:
            action === "approve" ? Boolean(parsed.data.bookingVerified) : false,
          operatorReply: parsed.data.operatorReply?.trim() || null,
          moderatorNote: moderatorNote?.trim() || null,
          moderatedAt: now,
        })
        .where(eq(travelerReviews.id, id))
        .returning({
          id: travelerReviews.id,
          companySlug: travelerReviews.companySlug,
          status: travelerReviews.status,
        });

      if (updated.length === 0) {
        return NextResponse.json({ error: "Review not found" }, { status: 404 });
      }

      revalidatePath("/reviews/");
      if (updated[0].companySlug) {
        revalidatePath(`/companies/${updated[0].companySlug}/`);
      }

      return NextResponse.json({ ok: true, item: updated[0] }, { status: 200 });
    }

    if (entityType === "company_submission") {
      const existingRows = await db
        .select()
        .from(companySubmissions)
        .where(eq(companySubmissions.id, id))
        .limit(1);
      const row = existingRows[0];
      if (!row) {
        return NextResponse.json({ error: "Company submission not found" }, { status: 404 });
      }

      if (action === "approve") {
        let slug = row.slug?.trim() || "";
        if (!slug) {
          const yamlSlugs = loadDataset().companies.map((c) => c.slug);
          const dbApproved = await db
            .select({ slug: companySubmissions.slug })
            .from(companySubmissions);
          const taken = new Set<string>(yamlSlugs);
          for (const item of dbApproved) {
            if (item.slug) taken.add(item.slug);
          }
          slug = slugifyCompanyName(row.brandName, taken);
        }

        const updated = await db
          .update(companySubmissions)
          .set({
            status: "approved",
            slug,
            verifiedRegistrations: Boolean(parsed.data.verifiedRegistrations),
            moderatorNote: moderatorNote?.trim() || null,
            moderatedAt: now,
          })
          .where(eq(companySubmissions.id, id))
          .returning({
            id: companySubmissions.id,
            slug: companySubmissions.slug,
            status: companySubmissions.status,
          });

        revalidatePath("/companies/");
        revalidatePath(`/companies/${slug}/`);
        revalidatePath("/verify/");
        revalidatePath("/write-review/");
        revalidatePath("/sitemap.xml");

        return NextResponse.json({ ok: true, item: updated[0] }, { status: 200 });
      }

      const updated = await db
        .update(companySubmissions)
        .set({
          status: "rejected",
          moderatorNote: moderatorNote?.trim() || null,
          moderatedAt: now,
        })
        .where(eq(companySubmissions.id, id))
        .returning({
          id: companySubmissions.id,
          slug: companySubmissions.slug,
          status: companySubmissions.status,
        });

      return NextResponse.json({ ok: true, item: updated[0] }, { status: 200 });
    }

    // correction
    const nextStatus = action === "approve" ? "resolved" : "rejected";
    const updated = await db
      .update(correctionRequests)
      .set({ status: nextStatus })
      .where(eq(correctionRequests.id, id))
      .returning({ id: correctionRequests.id, status: correctionRequests.status });

    if (updated.length === 0) {
      return NextResponse.json({ error: "Correction request not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, item: updated[0] }, { status: 200 });
  } catch (err) {
    console.error("[TCN Moderation] Action failed:", err);
    return NextResponse.json({ error: "Unable to save moderation action." }, { status: 500 });
  }
}

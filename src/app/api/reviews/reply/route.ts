import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { reviewReplies, travelerReviews } from "@/db/schema";
import { loadDatasetWithApprovedCompanies } from "@/lib/data/liveData";
import { checkCorrectionRateLimit, verifyTurnstileToken } from "@/lib/security/correctionGuard";
import {
  doesEmailMatchCompanyDomain,
  ReviewReplySubmitSchema,
} from "@/lib/validation/schemas";

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rate = checkCorrectionRateLimit(`reply:${ip}`, {
    limit: 8,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many reply submissions. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Malformed JSON request" }, { status: 400 });
  }

  if (typeof body.websiteHoneypot === "string" && body.websiteHoneypot.length > 0) {
    return NextResponse.json({
      id: `TCN-RPL-${randomUUID().slice(0, 8).toUpperCase()}`,
      status: "pending",
    });
  }

  const parsed = ReviewReplySubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid reply submission" },
      { status: 400 }
    );
  }

  const turnstileToken =
    typeof body.turnstileToken === "string" ? body.turnstileToken : undefined;
  const turnstile = await verifyTurnstileToken(turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json(
      { error: turnstile.error ?? "Verification challenge failed." },
      { status: 400 }
    );
  }

  const replyId = `TCN-RPL-${randomUUID().slice(0, 8).toUpperCase()}`;
  const db = getDb();

  if (!db) {
    console.info("[TCN Review Replies] Accepted (DATABASE_URL not configured — dry-run log):", {
      id: replyId,
      reviewId: parsed.data.reviewId,
    });
    return NextResponse.json(
      { id: replyId, persisted: false, status: "pending", domainMatched: false },
      { status: 201 }
    );
  }

  try {
    const targets = await db
      .select({
        id: travelerReviews.id,
        companySlug: travelerReviews.companySlug,
        companyName: travelerReviews.companyName,
        operatorReply: travelerReviews.operatorReply,
      })
      .from(travelerReviews)
      .where(
        and(eq(travelerReviews.id, parsed.data.reviewId), eq(travelerReviews.status, "approved"))
      )
      .limit(1);

    const target = targets[0];
    if (!target) {
      return NextResponse.json({ error: "Approved review not found." }, { status: 404 });
    }

    if (target.operatorReply && target.operatorReply.trim().length > 0) {
      return NextResponse.json(
        {
          error:
            "An official reply is already published on this review. Use Corrections to request an update.",
        },
        { status: 409 }
      );
    }

    let domainMatchesWebsite = false;
    if (target.companySlug) {
      const dataset = await loadDatasetWithApprovedCompanies();
      const matched = dataset.companies.find((c) => c.slug === target.companySlug);
      domainMatchesWebsite = doesEmailMatchCompanyDomain(
        parsed.data.responderEmail,
        matched?.websiteUrl
      );
    }

    await db.insert(reviewReplies).values({
      id: replyId,
      reviewId: target.id,
      companySlug: target.companySlug,
      companyName: target.companyName,
      responderName: parsed.data.responderName,
      responderRole: parsed.data.responderRole,
      responderEmail: parsed.data.responderEmail,
      domainMatchesWebsite,
      replyBody: parsed.data.replyBody,
      verificationNote: parsed.data.verificationNote?.trim() || null,
      status: "pending",
    });

    return NextResponse.json(
      {
        id: replyId,
        persisted: true,
        status: "pending",
        domainMatched: domainMatchesWebsite,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[TCN Review Replies] Database insert failed:", err);
    return NextResponse.json(
      { error: "Unable to save your official reply right now. Please try again shortly." },
      { status: 500 }
    );
  }
}

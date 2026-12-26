import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { TravelerReviewSubmitSchema } from "@/lib/validation/schemas";
import { getDb } from "@/db";
import { travelerReviews } from "@/db/schema";
import { checkCorrectionRateLimit, verifyTurnstileToken } from "@/lib/security/correctionGuard";

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rate = checkCorrectionRateLimit(`rev:${ip}`, {
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many review submissions. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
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
      id: `TCN-REV-${randomUUID().slice(0, 8).toUpperCase()}`,
      status: "pending",
    });
  }

  const parsed = TravelerReviewSubmitSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review submission" },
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

  const reviewId = `TCN-REV-${randomUUID().slice(0, 8).toUpperCase()}`;
  const db = getDb();

  if (db) {
    try {
      await db.insert(travelerReviews).values({
        id: reviewId,
        companySlug: parsed.data.companySlug ?? null,
        companyName: parsed.data.companyName,
        routeSlug: parsed.data.routeSlug ?? null,
        routeName: parsed.data.routeName,
        tripMonth: parsed.data.tripMonth,
        tripYear: parsed.data.tripYear,
        pricePaidUsd: parsed.data.pricePaidUsd ?? null,
        overallRating: parsed.data.overallRating,
        subRatingsJson: parsed.data.subRatings,
        title: parsed.data.title,
        body: parsed.data.body,
        reviewerName: parsed.data.reviewerName,
        isAnonymous: parsed.data.isAnonymous,
        reviewerCountry: parsed.data.reviewerCountry,
        reviewerEmail: parsed.data.reviewerEmail,
        verificationNote: parsed.data.verificationNote?.trim() || null,
        photoUrlsJson: [],
        bookingVerified: false,
        helpfulCount: 0,
        status: "pending",
      });
    } catch (err) {
      console.error("[TCN Reviews] Database insert failed:", err);
      return NextResponse.json(
        { error: "Unable to save your review right now. Please try again shortly." },
        { status: 500 }
      );
    }
  } else {
    console.info("[TCN Reviews] Accepted (DATABASE_URL not configured — dry-run log):", {
      id: reviewId,
      companyName: parsed.data.companyName,
      routeName: parsed.data.routeName,
    });
  }

  return NextResponse.json(
    { id: reviewId, persisted: Boolean(db), status: "pending" },
    { status: 201 }
  );
}

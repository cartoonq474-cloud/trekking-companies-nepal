import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { travelerReviews } from "@/db/schema";
import { checkCorrectionRateLimit } from "@/lib/security/correctionGuard";

const HelpfulSchema = z.object({
  reviewId: z.string().trim().min(3).max(64),
});

function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function POST(request: Request) {
  const ip = extractClientIp(request);
  const rate = checkCorrectionRateLimit(`helpful:${ip}`, {
    limit: 30,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many votes. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Malformed JSON request" }, { status: 400 });
  }

  const parsed = HelpfulSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Valid reviewId is required" }, { status: 400 });
  }

  const db = getDb();
  if (!db) {
    return NextResponse.json({ error: "Voting database unavailable" }, { status: 503 });
  }

  try {
    const updated = await db
      .update(travelerReviews)
      .set({ helpfulCount: sql`${travelerReviews.helpfulCount} + 1` })
      .where(
        and(eq(travelerReviews.id, parsed.data.reviewId), eq(travelerReviews.status, "approved"))
      )
      .returning({ helpfulCount: travelerReviews.helpfulCount });

    if (updated.length === 0) {
      return NextResponse.json({ error: "Approved review not found" }, { status: 404 });
    }

    return NextResponse.json({ helpfulCount: updated[0].helpfulCount }, { status: 200 });
  } catch (err) {
    console.error("[TCN Reviews] Helpful vote update failed:", err);
    return NextResponse.json({ error: "Unable to record vote right now" }, { status: 500 });
  }
}

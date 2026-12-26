import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { CorrectionRequestSchema } from "@/lib/validation/schemas";
import { getDb } from "@/db";
import { correctionRequests } from "@/db/schema";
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
  const rate = checkCorrectionRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many correction submissions. Please try again later." },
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

  // Silent drop if honeypot triggered (before schema validation since max(0) rejects non-empty values)
  if (typeof body.websiteHoneypot === "string" && body.websiteHoneypot.length > 0) {
    return NextResponse.json({ id: `TCN-REQ-${randomUUID().slice(0, 8).toUpperCase()}` });
  }

  const parsed = CorrectionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid correction payload" },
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

  const requestId = `TCN-COR-${randomUUID().slice(0, 8).toUpperCase()}`;
  const db = getDb();

  if (db) {
    try {
      await db.insert(correctionRequests).values({
        id: requestId,
        companyName: parsed.data.companyName,
        affectedField: parsed.data.affectedField,
        proposedCorrection: parsed.data.proposedCorrection,
        evidenceUrl: parsed.data.evidenceUrl,
        submitterRole: parsed.data.submitterRole,
        contactEmail: parsed.data.contactEmail,
      });
    } catch (err) {
      console.error("[TCN Corrections] Database insert failed:", err);
      return NextResponse.json(
        { error: "Unable to save correction right now. Please try again shortly." },
        { status: 500 }
      );
    }
  } else {
    console.info("[TCN Corrections] Accepted (DATABASE_URL not configured — dry-run log):", {
      id: requestId,
      companyName: parsed.data.companyName,
      affectedField: parsed.data.affectedField,
    });
  }

  return NextResponse.json({ id: requestId, persisted: Boolean(db) }, { status: 201 });
}

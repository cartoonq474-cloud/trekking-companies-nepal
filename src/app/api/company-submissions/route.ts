import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { CompanySubmissionSchema } from "@/lib/validation/schemas";
import { getDb } from "@/db";
import { companySubmissions } from "@/db/schema";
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
  const rate = checkCorrectionRateLimit(`add:${ip}`, {
    limit: 5,
    windowMs: 15 * 60 * 1000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many company submissions. Please try again later." },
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
      id: `TCN-ADD-${randomUUID().slice(0, 8).toUpperCase()}`,
      status: "pending",
    });
  }

  const parsed = CompanySubmissionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid company submission" },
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

  const submissionId = `TCN-ADD-${randomUUID().slice(0, 8).toUpperCase()}`;
  const db = getDb();

  const cleanRegs = parsed.data.registrations
    .filter((r) => (r.regNumber && r.regNumber.trim().length > 0) || (r.url && r.url.trim().length > 0))
    .map((r) => ({
      authorityId: r.authorityId,
      ...(r.regNumber?.trim() ? { regNumber: r.regNumber.trim() } : {}),
      ...(r.url?.trim() ? { url: r.url.trim() } : {}),
    }));

  if (db) {
    try {
      await db.insert(companySubmissions).values({
        id: submissionId,
        slug: null,
        brandName: parsed.data.brandName,
        legalName: parsed.data.legalName?.trim() || null,
        websiteUrl: parsed.data.websiteUrl,
        foundedYear: parsed.data.foundedYear ?? null,
        hqCity: parsed.data.hqCity,
        hqCountry: parsed.data.hqCountry,
        officeAddress: parsed.data.officeAddress?.trim() || null,
        operatorRole: parsed.data.operatorRole,
        registrationsJson: cleanRegs,
        routeSlugsJson: parsed.data.routeSlugs,
        pricingUrl: parsed.data.pricingUrl?.trim() || null,
        womenLed: parsed.data.womenLed,
        privateAvailable: parsed.data.privateAvailable,
        smallGroupAvailable: parsed.data.smallGroupAvailable,
        editorialSummary: parsed.data.editorialSummary?.trim() || null,
        submitterName: parsed.data.submitterName,
        submitterRole: parsed.data.submitterRole,
        submitterEmail: parsed.data.submitterEmail,
        notes: parsed.data.notes?.trim() || null,
        verifiedRegistrations: false,
        status: "pending",
      });
    } catch (err) {
      console.error("[TCN Company Submissions] Database insert failed:", err);
      return NextResponse.json(
        { error: "Unable to save company submission right now. Please try again shortly." },
        { status: 500 }
      );
    }
  } else {
    console.info("[TCN Company Submissions] Accepted (DATABASE_URL not configured — dry-run log):", {
      id: submissionId,
      brandName: parsed.data.brandName,
    });
  }

  return NextResponse.json(
    { id: submissionId, persisted: Boolean(db), status: "pending" },
    { status: 201 }
  );
}

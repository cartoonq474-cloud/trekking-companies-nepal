import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  checkCorrectionRateLimit,
  resetCorrectionRateLimitStore,
  verifyTurnstileToken,
} from "../correctionGuard";

describe("correctionGuard rate limiting & Turnstile verification", () => {
  const originalSecret = process.env.TURNSTILE_SECRET_KEY;

  beforeEach(() => {
    resetCorrectionRateLimitStore();
    delete process.env.TURNSTILE_SECRET_KEY;
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.TURNSTILE_SECRET_KEY;
    } else {
      process.env.TURNSTILE_SECRET_KEY = originalSecret;
    }
  });

  it("allows requests within the sliding window and blocks once limit is exceeded", () => {
    const t0 = 1_700_000_000_000;
    const first = checkCorrectionRateLimit("203.0.113.10", { limit: 2, windowMs: 60_000, now: t0 });
    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);

    const second = checkCorrectionRateLimit("203.0.113.10", { limit: 2, windowMs: 60_000, now: t0 + 10_000 });
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);

    const blocked = checkCorrectionRateLimit("203.0.113.10", { limit: 2, windowMs: 60_000, now: t0 + 20_000 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Independent IP stays unaffected
    const otherIp = checkCorrectionRateLimit("203.0.113.11", { limit: 2, windowMs: 60_000, now: t0 + 20_000 });
    expect(otherIp.allowed).toBe(true);

    // First timestamp expires after 60s; second (t0+10s) remains active in sliding window
    const afterExpiry = checkCorrectionRateLimit("203.0.113.10", {
      limit: 2,
      windowMs: 60_000,
      now: t0 + 61_000,
    });
    expect(afterExpiry.allowed).toBe(true);
    expect(afterExpiry.remaining).toBe(0);

    // All prior timestamps expire after 60s past the most recent allowed request
    const afterFullExpiry = checkCorrectionRateLimit("203.0.113.10", {
      limit: 2,
      windowMs: 60_000,
      now: t0 + 122_000,
    });
    expect(afterFullExpiry.allowed).toBe(true);
    expect(afterFullExpiry.remaining).toBe(1);
  });

  it("skips Turnstile when secret is unset and rejects empty tokens when secret is configured", async () => {
    const skipped = await verifyTurnstileToken(undefined, "203.0.113.10");
    expect(skipped).toEqual({ ok: true, skipped: true });

    process.env.TURNSTILE_SECRET_KEY = "test-secret";
    const missing = await verifyTurnstileToken("", "203.0.113.10");
    expect(missing.ok).toBe(false);
    expect(missing.error).toContain("Verification token required");
  });
});

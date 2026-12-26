export interface RateLimitOptions {
  limit?: number;
  windowMs?: number;
  now?: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const DEFAULT_LIMIT = 10;
const DEFAULT_WINDOW_MS = 15 * 60 * 1000;

const requestBuckets = new Map<string, number[]>();

export function checkCorrectionRateLimit(
  ip: string,
  options: RateLimitOptions = {}
): RateLimitResult {
  const limit = options.limit ?? DEFAULT_LIMIT;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const now = options.now ?? Date.now();
  const key = ip || "unknown";

  const cutoff = now - windowMs;
  const timestamps = (requestBuckets.get(key) ?? []).filter((ts) => ts > cutoff);

  if (timestamps.length >= limit) {
    const oldest = timestamps[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    requestBuckets.set(key, timestamps);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  timestamps.push(now);
  requestBuckets.set(key, timestamps);
  return {
    allowed: true,
    remaining: Math.max(0, limit - timestamps.length),
    retryAfterSeconds: 0,
  };
}

export function resetCorrectionRateLimitStore() {
  requestBuckets.clear();
}

export interface TurnstileVerificationResult {
  ok: boolean;
  skipped?: boolean;
  error?: string;
}

export async function verifyTurnstileToken(
  token: string | undefined,
  ip?: string
): Promise<TurnstileVerificationResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    return { ok: true, skipped: true };
  }

  if (!token || !token.trim()) {
    return { ok: false, error: "Verification token required." };
  }

  try {
    const formData = new URLSearchParams();
    formData.set("secret", secret);
    formData.set("response", token.trim());
    if (ip && ip !== "unknown") {
      formData.set("remoteip", ip);
    }

    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData.toString(),
    });

    if (!res.ok) {
      return { ok: false, error: "Verification service unavailable." };
    }

    const data = (await res.json()) as { success?: boolean };
    if (data.success === true) {
      return { ok: true };
    }

    return { ok: false, error: "Verification challenge failed." };
  } catch {
    return { ok: false, error: "Verification service error." };
  }
}

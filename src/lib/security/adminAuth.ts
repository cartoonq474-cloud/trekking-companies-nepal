import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "tcn_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function resolveSecret(secretOverride?: string): string | null {
  const value = (secretOverride ?? process.env.ADMIN_MODERATION_SECRET ?? "").trim();
  return value.length >= 12 ? value : null;
}

export function isAdminAuthConfigured(secretOverride?: string): boolean {
  return resolveSecret(secretOverride) !== null;
}

function sha256Buffer(input: string): Buffer {
  return crypto.createHash("sha256").update(input, "utf8").digest();
}

export function verifyAdminPassphrase(input: string, secretOverride?: string): boolean {
  const secret = resolveSecret(secretOverride);
  if (!secret || typeof input !== "string" || input.length === 0) {
    return false;
  }
  const a = sha256Buffer(input);
  const b = sha256Buffer(secret);
  return crypto.timingSafeEqual(a, b);
}

function signPayload(payload: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payload, "utf8").digest("hex");
}

export function createAdminSessionToken(
  secretOverride?: string,
  nowMs: number = Date.now()
): string {
  const secret = resolveSecret(secretOverride);
  if (!secret) {
    throw new Error("ADMIN_MODERATION_SECRET is not configured (minimum 12 characters).");
  }
  const expiresAtSec = Math.floor(nowMs / 1000) + SESSION_TTL_SECONDS;
  const payload = `v1.${expiresAtSec}`;
  const sig = signPayload(payload, secret);
  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
  secretOverride?: string,
  nowMs: number = Date.now()
): boolean {
  const secret = resolveSecret(secretOverride);
  if (!secret || !token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") {
    return false;
  }

  const expiresAtSec = Number(parts[1]);
  const providedSig = parts[2];
  if (!Number.isInteger(expiresAtSec) || !/^[a-f0-9]{64}$/i.test(providedSig)) {
    return false;
  }

  const nowSec = Math.floor(nowMs / 1000);
  if (expiresAtSec <= nowSec) {
    return false;
  }

  const expectedSig = signPayload(`${parts[0]}.${parts[1]}`, secret);
  const a = Buffer.from(providedSig, "hex");
  const b = Buffer.from(expectedSig, "hex");
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export async function isAdminRequestAuthenticated(): Promise<boolean> {
  if (!isAdminAuthConfigured()) {
    return false;
  }
  try {
    const store = await cookies();
    const token = store.get(ADMIN_SESSION_COOKIE)?.value;
    return verifyAdminSessionToken(token);
  } catch {
    return false;
  }
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_TTL_SECONDS,
  };
}

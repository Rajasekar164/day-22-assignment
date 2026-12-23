
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "grandway_admin_session";
const SESSION_DURATION = 8 * 60 * 60 * 1000;

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET is not configured");
  }

  return secret;
}

function createSignature(payload: string) {
  return createHmac("sha256", getSecret())
    .update(payload)
    .digest("hex");
}

export function createAdminToken() {
  const expiresAt = Date.now() + SESSION_DURATION;
  const payload = `admin:${expiresAt}`;

  return `${payload}:${createSignature(payload)}`;
}

export function verifyAdminToken(token: string | undefined) {
  if (!token) return false;

  try {
    const parts = token.split(":");

    if (parts.length !== 3 || parts[0] !== "admin") {
      return false;
    }

    const payload = `${parts[0]}:${parts[1]}`;
    const expiresAt = Number(parts[1]);
    const suppliedSignature = parts[2];

    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      return false;
    }

    const expectedSignature = createSignature(payload);

    const supplied = Buffer.from(suppliedSignature, "hex");
    const expected = Buffer.from(expectedSignature, "hex");

    if (supplied.length !== expected.length) {
      return false;
    }

    return timingSafeEqual(supplied, expected);
  } catch {
    return false;
  }
}

export async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  return verifyAdminToken(token);
}

export async function requireAdmin() {
  return isAdmin();
}

export { COOKIE_NAME, SESSION_DURATION };

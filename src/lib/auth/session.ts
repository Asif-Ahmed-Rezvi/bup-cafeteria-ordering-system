import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

// ---------------------------------------------------------------------------
// Session management via a signed JWT stored in an httpOnly cookie. Uses `jose`
// so the same verification works in both the Node runtime (route handlers) and
// the Edge runtime (middleware).
// ---------------------------------------------------------------------------

export const SESSION_COOKIE = "bup_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 days

function secretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set.");
  return new TextEncoder().encode(secret);
}

export interface SessionPayload {
  uid: string;
}

export async function signSession(uid: string): Promise<string> {
  return new SignJWT({ uid })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE_SECONDS}s`)
    .sign(secretKey());
}

export async function verifySession(
  token: string | undefined
): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (typeof payload.uid !== "string") return null;
    return { uid: payload.uid };
  } catch {
    return null;
  }
}

// Set the session cookie (call from a route handler).
export async function createSessionCookie(uid: string): Promise<void> {
  const token = await signSession(uid);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

// Read + verify the current session from the request cookies.
export async function getSessionUid(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const payload = await verifySession(token);
  return payload?.uid ?? null;
}

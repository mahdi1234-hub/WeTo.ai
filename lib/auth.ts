import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

export const AUTH_COOKIE = "weto_session";

export type Session = {
  sub: string; // user id (email-derived)
  email: string;
  name: string;
};

function secret() {
  const s = process.env.AUTH_SECRET || "dev-secret-change-me-change-me-change";
  return new TextEncoder().encode(s);
}

export async function signSession(payload: Session): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .setSubject(payload.sub)
    .sign(secret());
}

export async function verifySessionToken(
  token: string | undefined | null
): Promise<Session | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.email || !payload.sub) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name ?? payload.email),
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const token = cookies().get(AUTH_COOKIE)?.value;
  return verifySessionToken(token);
}

export async function setSessionCookie(token: string) {
  cookies().set(AUTH_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSessionCookie() {
  cookies().delete(AUTH_COOKIE);
}

export function userIdFromEmail(email: string): string {
  return email.trim().toLowerCase();
}

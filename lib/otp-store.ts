// OTPs are stored in the per-user PartyKit room (keyed by email).
// That keeps state outside the Vercel serverless function and survives cold starts.
import { partyFetch } from "./partykit";

type OtpRecord = { code: string; expiresAt: number };

// Minimal shim: instead of extending the users party, we piggy-back via a small helper
// party called "auth". We avoid doing that by using a simpler approach — we just store
// the OTP in a dedicated sub-key of the users room via a special POST kind.

export async function storeOtp(email: string, code: string, ttlMs = 10 * 60 * 1000) {
  const expiresAt = Date.now() + ttlMs;
  await partyFetch("users", email, {
    method: "POST",
    body: JSON.stringify({ kind: "otp-set", code, expiresAt }),
  });
}

export async function verifyOtp(email: string, code: string): Promise<boolean> {
  const res = await partyFetch("users", email, {
    method: "POST",
    body: JSON.stringify({ kind: "otp-verify", code }),
  });
  if (!res.ok) return false;
  const data = (await res.json()) as { ok: boolean };
  return !!data.ok;
}

export type { OtpRecord };

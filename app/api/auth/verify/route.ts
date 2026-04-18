import { NextRequest, NextResponse } from "next/server";
import {
  displayNameFromEmail,
} from "@/lib/utils";
import {
  setSessionCookie,
  signSession,
  userIdFromEmail,
} from "@/lib/auth";
import { verifyOtp } from "@/lib/otp-store";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email, code } = (await req.json()) as {
      email?: string;
      code?: string;
    };
    if (!email || !code) {
      return NextResponse.json(
        { error: "Email and code are required." },
        { status: 400 }
      );
    }
    const normalized = email.trim().toLowerCase();
    const ok = await verifyOtp(userIdFromEmail(normalized), code.trim());
    if (!ok) {
      return NextResponse.json(
        { error: "Invalid or expired code." },
        { status: 401 }
      );
    }
    const name = displayNameFromEmail(normalized);
    const token = await signSession({
      sub: userIdFromEmail(normalized),
      email: normalized,
      name,
    });
    await setSessionCookie(token);
    return NextResponse.json({ ok: true, user: { email: normalized, name } });
  } catch (e: any) {
    console.error("auth/verify failed", e);
    return NextResponse.json(
      { error: e?.message ?? "Could not verify code." },
      { status: 500 }
    );
  }
}

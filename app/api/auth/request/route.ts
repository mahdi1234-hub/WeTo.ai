import { NextRequest, NextResponse } from "next/server";
import { randomOtp, sendOtpEmail } from "@/lib/mailer";
import { storeOtp } from "@/lib/otp-store";
import { userIdFromEmail } from "@/lib/auth";

export const runtime = "nodejs";

function isValidEmail(e: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { email?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    const code = randomOtp();
    await storeOtp(userIdFromEmail(email), code);
    await sendOtpEmail(email, code);
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    console.error("auth/request failed", e);
    return NextResponse.json(
      { error: e?.message ?? "Could not send verification email." },
      { status: 500 }
    );
  }
}

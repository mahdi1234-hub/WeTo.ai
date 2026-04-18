import nodemailer from "nodemailer";

let cached: nodemailer.Transporter | null = null;

function getTransporter() {
  if (cached) return cached;
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = (process.env.SMTP_SECURE ?? "true") === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    throw new Error(
      "SMTP_USER/SMTP_PASS not configured. Set them in your environment (see .env.example)."
    );
  }
  cached = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
  return cached;
}

export async function sendOtpEmail(to: string, code: string) {
  const transporter = getTransporter();
  const from =
    process.env.SMTP_FROM ||
    `"WeTo.ai" <${process.env.SMTP_USER ?? "no-reply@weto.ai"}>`;
  await transporter.sendMail({
    from,
    to,
    subject: `${code} is your WeTo.ai login code`,
    text: `Your WeTo.ai verification code is: ${code}\n\nThis code expires in 10 minutes. If you didn't request it, you can ignore this email.`,
    html: `<!doctype html>
<html><body style="font-family: Inter, Arial, sans-serif; background:#f7f8f9; padding: 24px;">
  <table role="presentation" width="100%" style="max-width:520px; margin:0 auto; background:white; border-radius:16px; padding:32px; box-shadow: 0 4px 20px rgba(16,24,40,0.06);">
    <tr><td>
      <div style="display:flex; align-items:center; gap:10px; margin-bottom:24px;">
        <div style="width:32px; height:32px; border-radius:10px; background:#17bc66; color:white; display:inline-block; line-height:32px; text-align:center; font-weight:700;">W</div>
        <strong style="font-size:18px; color:#171a20;">WeTo.ai</strong>
      </div>
      <h1 style="font-size:22px; color:#171a20; margin:0 0 8px;">Your login code</h1>
      <p style="color:#4e5660; margin:0 0 24px;">Use the code below to sign in to WeTo.ai. This code expires in 10 minutes.</p>
      <div style="font-size:32px; font-weight:700; letter-spacing:8px; text-align:center; padding:16px; background:#f3fbf6; color:#0c7b44; border-radius:12px;">${code}</div>
      <p style="color:#6b7480; font-size:13px; margin:24px 0 0;">If you didn't request this, you can safely ignore this email.</p>
    </td></tr>
  </table>
</body></html>`,
  });
}

export function randomOtp(): string {
  const n = Math.floor(Math.random() * 1_000_000);
  return n.toString().padStart(6, "0");
}

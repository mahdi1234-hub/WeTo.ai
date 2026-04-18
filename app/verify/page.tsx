"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

function VerifyInner() {
  const router = useRouter();
  const search = useSearchParams();
  const email = search.get("email") || "";
  const next = search.get("next") || "/";
  const [digits, setDigits] = useState<string[]>(Array(6).fill(""));
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!email) router.replace("/login");
  }, [email, router]);

  function setDigit(i: number, v: string) {
    const sanitized = v.replace(/\D/g, "").slice(0, 1);
    const nextDigits = [...digits];
    nextDigits[i] = sanitized;
    setDigits(nextDigits);
    if (sanitized && i < 5) inputs.current[i + 1]?.focus();
  }

  function onKeyDown(i: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[i] && i > 0) {
      inputs.current[i - 1]?.focus();
    }
  }

  function onPaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!text) return;
    e.preventDefault();
    const next = Array(6).fill("");
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setDigits(next);
    inputs.current[Math.min(text.length, 5)]?.focus();
  }

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    const code = digits.join("");
    if (code.length !== 6) {
      setError("Enter all 6 digits.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not verify");
      router.replace(next);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function resend() {
    setResending(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send code");
      setNotice("A new code is on the way.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  }

  useEffect(() => {
    if (digits.every((d) => d.length === 1)) {
      submit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [digits]);

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-white to-brand-50">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-white rounded-2xl border border-ink-100 shadow-soft p-7"
      >
        <Logo className="mb-6" />
        <h2 className="text-xl font-semibold text-ink-900">
          Enter the 6-digit code
        </h2>
        <p className="text-ink-500 text-sm mt-1">
          We sent it to <strong>{email}</strong>. Codes expire in 10 minutes.
        </p>

        <div className="mt-5 grid grid-cols-6 gap-2">
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputs.current[i] = el;
              }}
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={d}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => onKeyDown(i, e)}
              onPaste={onPaste}
              className="h-12 text-center text-lg font-semibold rounded-xl border border-ink-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-400"
            />
          ))}
        </div>

        {error && (
          <div className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}
        {notice && (
          <div className="mt-4 text-sm text-brand-700 bg-brand-50 rounded-lg px-3 py-2">
            {notice}
          </div>
        )}

        <Button
          type="submit"
          disabled={loading}
          variant="brand"
          size="lg"
          className="w-full mt-5"
        >
          {loading ? "Verifying…" : "Verify and continue"}
        </Button>

        <div className="mt-4 flex items-center justify-between text-sm text-ink-500">
          <button
            type="button"
            className="text-ink-700 hover:text-ink-900"
            onClick={() => router.push("/login")}
          >
            ← Different email
          </button>
          <button
            type="button"
            className="text-brand-600 hover:text-brand-700 disabled:opacity-50"
            onClick={resend}
            disabled={resending}
          >
            {resending ? "Resending…" : "Resend code"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="p-8 text-ink-500">Loading…</div>}>
      <VerifyInner />
    </Suspense>
  );
}

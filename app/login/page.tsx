"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";

function LoginInner() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get("next") || "/";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send code");
      const url = new URL("/verify", window.location.origin);
      url.searchParams.set("email", email);
      if (next) url.searchParams.set("next", next);
      router.push(url.pathname + url.search);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between p-10 bg-gradient-to-br from-brand-50 to-white">
        <Logo />
        <div>
          <h1 className="text-4xl font-semibold text-ink-900 leading-tight tracking-tight">
            Real-time chat,
            <br /> with memory.
          </h1>
          <p className="text-ink-600 mt-4 max-w-md">
            WeTo.ai lets your team chat instantly, filter the full conversation
            history by date, search with a click, and favorite the threads that
            matter. All yours — emoji, GIFs and icons included.
          </p>
        </div>
        <div className="text-ink-400 text-xs">
          © {new Date().getFullYear()} WeTo.ai · built with PartyKit + Next.js
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <form
          onSubmit={submit}
          className="w-full max-w-sm bg-white rounded-2xl border border-ink-100 shadow-soft p-7"
        >
          <div className="lg:hidden mb-6">
            <Logo />
          </div>
          <h2 className="text-xl font-semibold text-ink-900">Sign in</h2>
          <p className="text-ink-500 text-sm mt-1">
            We'll email you a 6-digit code — no password needed.
          </p>

          <div className="mt-5">
            <label className="text-xs font-medium text-ink-600" htmlFor="email">
              Work email
            </label>
            <Input
              id="email"
              type="email"
              autoFocus
              required
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5"
            />
          </div>

          {error && (
            <div className="mt-4 text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading || !email}
            variant="brand"
            size="lg"
            className="w-full mt-5"
          >
            {loading ? "Sending…" : "Send verification code"}
          </Button>

          <p className="text-xs text-ink-400 mt-4">
            By continuing you agree that WeTo.ai stores your email and chat
            history in PartyKit room storage.
          </p>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-ink-500">Loading…</div>}>
      <LoginInner />
    </Suspense>
  );
}

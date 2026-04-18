"use client";

import { cn, initialsFromEmail } from "@/lib/utils";

const COLORS = [
  "#17bc66",
  "#0ea5e9",
  "#8b5cf6",
  "#f59e0b",
  "#ef4444",
  "#ec4899",
  "#14b8a6",
  "#6366f1",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export function Avatar({
  email,
  size = 32,
  className,
}: {
  email?: string | null;
  size?: number;
  className?: string;
}) {
  const initials = initialsFromEmail(email);
  const color = COLORS[hash(email ?? "x") % COLORS.length];
  return (
    <div
      className={cn(
        "inline-flex items-center justify-center rounded-full text-white font-semibold tracking-tight",
        className
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.42)),
        background: color,
      }}
      aria-label={email ?? ""}
    >
      {initials}
    </div>
  );
}

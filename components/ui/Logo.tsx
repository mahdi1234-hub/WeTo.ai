import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2 select-none", className)}>
      <span
        className="inline-flex h-7 w-7 items-center justify-center rounded-xl text-white text-[13px] font-bold"
        style={{ background: "linear-gradient(135deg, #34d391 0%, #0c9b52 100%)" }}
      >
        W
      </span>
      <span className="font-semibold text-ink-900 text-[15px] tracking-tight">
        WeTo<span className="text-brand-500">.ai</span>
      </span>
    </div>
  );
}

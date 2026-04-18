"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calendar, Search, Star } from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { format } from "date-fns";
import Fuse from "fuse.js";
import { Avatar } from "@/components/ui/Avatar";
import { formatChatDay, formatRelativeTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import type { ChatSummary, SessionUser } from "@/lib/types";

export function ChatListView({
  user,
  chats,
}: {
  user: SessionUser;
  chats: ChatSummary[];
}) {
  const [q, setQ] = useState("");
  const [range, setRange] = useState<DateRange | undefined>(undefined);
  const [onlyFav, setOnlyFav] = useState(false);
  const [showFilter, setShowFilter] = useState(false);

  const fuse = useMemo(
    () =>
      new Fuse(chats, {
        keys: ["title", "preview", "participants"],
        threshold: 0.4,
        ignoreLocation: true,
      }),
    [chats]
  );

  const filtered = useMemo(() => {
    let list = q.trim() ? fuse.search(q.trim()).map((r) => r.item) : [...chats];
    if (onlyFav) list = list.filter((c) => c.favorite);
    if (range?.from) {
      const from = range.from.getTime();
      const to = (range.to ?? range.from).getTime() + 24 * 60 * 60 * 1000 - 1;
      list = list.filter(
        (c) => c.lastMessageAt >= from && c.lastMessageAt <= to
      );
    }
    return list.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
  }, [chats, fuse, q, range, onlyFav]);

  const grouped = useMemo(() => {
    const buckets: Record<string, ChatSummary[]> = {};
    const order: string[] = [];
    for (const c of filtered) {
      const label = formatChatDay(c.lastMessageAt);
      if (!buckets[label]) {
        buckets[label] = [];
        order.push(label);
      }
      buckets[label].push(c);
    }
    return order.map((label) => ({ label, items: buckets[label] }));
  }, [filtered]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="max-w-3xl mx-auto px-6 py-10">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-semibold text-ink-900 tracking-tight">
              Your chats
            </h1>
            <p className="text-sm text-ink-500 mt-1">
              Browse every conversation with full date, time and search
              filtering.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 flex-wrap">
          <div className="relative flex-1 min-w-[240px]">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
            />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search titles, people and messages"
              className="h-10 w-full pl-9 pr-3 rounded-xl border border-ink-200 bg-white text-sm placeholder:text-ink-400 outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-500/30"
            />
          </div>
          <Popover.Root open={showFilter} onOpenChange={setShowFilter}>
            <Popover.Trigger asChild>
              <button
                className={cn(
                  "inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-sm",
                  range?.from
                    ? "bg-brand-50 border-brand-300 text-brand-700"
                    : "bg-white border-ink-200 text-ink-700 hover:bg-ink-50"
                )}
              >
                <Calendar size={14} />
                {range?.from
                  ? `${format(range.from, "MMM d")}${
                      range.to && range.to.getTime() !== range.from.getTime()
                        ? ` – ${format(range.to, "MMM d")}`
                        : ""
                    }`
                  : "Filter by date"}
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                className="z-50 bg-white rounded-2xl shadow-pop border border-ink-100 p-3"
                sideOffset={8}
                align="start"
              >
                <DayPicker
                  mode="range"
                  numberOfMonths={2}
                  selected={range}
                  onSelect={setRange}
                />
                <div className="flex items-center justify-between pt-2 border-t border-ink-100 mt-2 text-sm">
                  <button
                    type="button"
                    onClick={() => setRange(undefined)}
                    className="text-ink-500 hover:text-ink-900"
                  >
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowFilter(false)}
                    className="text-brand-600 hover:text-brand-700 font-medium"
                  >
                    Done
                  </button>
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          <button
            onClick={() => setOnlyFav(!onlyFav)}
            className={cn(
              "inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-sm",
              onlyFav
                ? "bg-amber-50 border-amber-300 text-amber-700"
                : "bg-white border-ink-200 text-ink-700 hover:bg-ink-50"
            )}
          >
            <Star size={14} className={cn(onlyFav && "fill-amber-400")} />
            Favorites
          </button>
        </div>

        <div className="mt-6 space-y-8">
          {grouped.length === 0 && (
            <div className="text-ink-500 text-sm">No chats to show.</div>
          )}
          {grouped.map((g) => (
            <section key={g.label}>
              <div className="text-xs uppercase tracking-wider text-ink-400 mb-2">
                {g.label}
              </div>
              <div className="divide-y divide-ink-100">
                {g.items.map((c) => (
                  <Link
                    key={c.roomId}
                    href={`/chat/${encodeURIComponent(c.roomId)}`}
                    className="block flex items-start gap-3 py-3 -mx-2 px-2 rounded-lg hover:bg-ink-50"
                  >
                    <Avatar
                      email={
                        c.participants.filter((p) => p !== user.email)[0] ??
                        c.title
                      }
                      size={36}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-medium text-ink-900 truncate">
                          {c.title}
                        </div>
                        {c.favorite && (
                          <Star
                            size={13}
                            className="text-amber-500 fill-amber-400"
                          />
                        )}
                      </div>
                      <div className="text-sm text-ink-500 truncate">
                        {c.preview ||
                          c.participants
                            .filter((p) => p !== user.email)
                            .join(", ") ||
                          "No messages yet"}
                      </div>
                    </div>
                    <div className="text-xs text-ink-400 whitespace-nowrap pt-1">
                      {formatRelativeTime(c.lastMessageAt)}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

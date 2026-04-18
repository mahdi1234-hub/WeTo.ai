"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Paperclip,
  ArrowUp,
  AtSign,
  Star,
  Calendar,
  MessageCircle,
} from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { Avatar } from "@/components/ui/Avatar";
import type { ChatSummary, SessionUser } from "@/lib/types";
import {
  formatChatDay,
  formatRelativeTime,
} from "@/lib/time";
import { cn } from "@/lib/utils";
import { NewChatDialog } from "./NewChatDialog";
import { SearchDialog } from "./SearchDialog";
import { format } from "date-fns";

const SUGGESTIONS = [
  "Start a new chat",
  "Find a conversation by date",
  "Who am I chatting with today?",
];

export function HomeView({
  user,
  chats,
}: {
  user: SessionUser;
  chats: ChatSummary[];
}) {
  const [prompt, setPrompt] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [range, setRange] = useState<DateRange | undefined>(undefined);
  const [showFilter, setShowFilter] = useState(false);

  function clickSuggestion(s: string) {
    if (s.startsWith("Start")) setNewOpen(true);
    else if (s.startsWith("Find")) setShowFilter(true);
    else setSearchOpen(true);
  }

  const filteredChats = useMemo(() => {
    let list = [...chats];
    if (range?.from) {
      const from = range.from.getTime();
      const to = (range.to ?? range.from).getTime() + 24 * 60 * 60 * 1000 - 1;
      list = list.filter(
        (c) => c.lastMessageAt >= from && c.lastMessageAt <= to
      );
    }
    if (prompt.trim()) {
      const q = prompt.trim().toLowerCase();
      list = list.filter(
        (c) =>
          c.title.toLowerCase().includes(q) ||
          c.preview.toLowerCase().includes(q) ||
          c.participants.some((p) => p.toLowerCase().includes(q))
      );
    }
    return list.sort((a, b) => b.lastMessageAt - a.lastMessageAt);
  }, [chats, range, prompt]);

  const grouped = useMemo(() => groupByBucket(filteredChats), [filteredChats]);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="max-w-3xl mx-auto px-6 pt-20 pb-24">
        <div className="flex flex-col items-center text-center">
          <div className="relative mb-3">
            <div className="h-14 w-14 rounded-full bg-brand-300" />
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs">
              <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
                <path
                  d="M3 2 L7 6 M12 2 L8 6"
                  stroke="#0d5030"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
          <h1 className="text-[28px] font-semibold tracking-tight text-ink-900">
            How can we help?
          </h1>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => clickSuggestion(s)}
                className="inline-flex items-center gap-2 px-3 h-8 rounded-full border border-ink-200 bg-white text-sm text-ink-700 hover:bg-ink-50"
              >
                <MessageCircle size={13} className="text-ink-400" />
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSearchOpen(true);
            }}
            className="mt-6 w-full"
          >
            <div className="rounded-2xl border border-ink-200 bg-white shadow-soft p-2.5 flex flex-col gap-2 text-left">
              <input
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask WeTo.ai anything or search your chats…"
                className="w-full bg-transparent px-2 py-2 text-sm text-ink-900 placeholder:text-ink-400 outline-none"
              />
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setNewOpen(true)}
                    className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full border border-ink-200 text-xs text-ink-700 hover:bg-ink-50"
                  >
                    <AtSign size={13} />
                    New chat
                  </button>
                  <Popover.Root open={showFilter} onOpenChange={setShowFilter}>
                    <Popover.Trigger asChild>
                      <button
                        type="button"
                        className={cn(
                          "inline-flex items-center gap-1.5 h-8 px-3 rounded-full border text-xs",
                          range?.from
                            ? "bg-brand-50 border-brand-300 text-brand-700"
                            : "bg-white border-ink-200 text-ink-700 hover:bg-ink-50"
                        )}
                      >
                        <Calendar size={13} />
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
                          numberOfMonths={1}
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
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    className="h-8 w-8 rounded-full inline-flex items-center justify-center text-ink-500 hover:bg-ink-100"
                    title="Attach"
                  >
                    <Paperclip size={15} />
                  </button>
                  <button
                    type="submit"
                    className="h-8 w-8 rounded-full inline-flex items-center justify-center bg-ink-800 text-white hover:bg-ink-900"
                    aria-label="Search"
                    title="Search"
                  >
                    <ArrowUp size={15} />
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="mt-12 space-y-8">
          {grouped.length === 0 && (
            <div className="text-center text-ink-500 text-sm">
              No chats match the current filter.{" "}
              <button
                onClick={() => setNewOpen(true)}
                className="text-brand-600 hover:text-brand-700 font-medium"
              >
                Start one →
              </button>
            </div>
          )}
          {grouped.map(({ label, items }) => (
            <section key={label}>
              <div className="text-xs uppercase tracking-wider text-ink-400 mb-2">
                {label}
              </div>
              <div className="divide-y divide-ink-100">
                {items.map((c) => (
                  <ChatRow key={c.roomId} chat={c} currentUser={user.email} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <NewChatDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        user={user}
        onCreated={(s) => {
          window.location.href = `/chat/${encodeURIComponent(s.roomId)}`;
        }}
      />
      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} chats={chats} />
    </div>
  );
}

function ChatRow({
  chat,
  currentUser,
}: {
  chat: ChatSummary;
  currentUser: string;
}) {
  const others = chat.participants.filter((p) => p !== currentUser);
  const primary = others[0];
  return (
    <Link
      href={`/chat/${encodeURIComponent(chat.roomId)}`}
      className="block py-3 flex items-start gap-3 hover:bg-ink-50 -mx-2 px-2 rounded-lg"
    >
      <Avatar email={primary ?? chat.title} size={36} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <div className="font-medium text-ink-900 truncate">{chat.title}</div>
          {chat.favorite && (
            <Star size={13} className="text-amber-500 fill-amber-400" />
          )}
        </div>
        <div className="text-sm text-ink-500 truncate">
          {chat.preview || others.join(", ") || "No messages yet"}
        </div>
      </div>
      <div className="text-xs text-ink-400 whitespace-nowrap pt-1">
        {formatRelativeTime(chat.lastMessageAt)}
      </div>
    </Link>
  );
}

function groupByBucket(chats: ChatSummary[]): {
  label: string;
  items: ChatSummary[];
}[] {
  const buckets: Record<string, ChatSummary[]> = {};
  const order: string[] = [];
  for (const c of chats) {
    const label = formatChatDay(c.lastMessageAt);
    if (!buckets[label]) {
      buckets[label] = [];
      order.push(label);
    }
    buckets[label].push(c);
  }
  return order.map((label) => ({ label, items: buckets[label] }));
}

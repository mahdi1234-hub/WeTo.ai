"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import usePartySocket from "partysocket/react";
import {
  Smile,
  Sticker,
  Paperclip,
  Send,
  Star,
  Users,
  Link2,
  Calendar,
  Search as SearchIcon,
  Trash2,
} from "lucide-react";
import * as Popover from "@radix-ui/react-popover";
import * as Tooltip from "@radix-ui/react-tooltip";
import { DayPicker, type DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import data from "@emoji-mart/data";
import dynamic from "next/dynamic";
import { format } from "date-fns";
import { Avatar } from "@/components/ui/Avatar";
import {
  formatChatDay,
  formatMessageTime,
  formatRelativeTime,
} from "@/lib/time";
import { PARTYKIT_HOST } from "@/lib/partykit";
import type { ChatMessage, ChatSummary, SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";

const EmojiPicker = dynamic(() => import("@emoji-mart/react"), { ssr: false });
const GifPicker = dynamic(
  async () => {
    const mod = await import("gif-picker-react");
    return mod.default;
  },
  { ssr: false }
);

type Presence = { id: string; email: string; name: string };

export function ChatRoom({
  user,
  roomId,
  summary,
  initialMessages,
}: {
  user: SessionUser;
  roomId: string;
  summary?: ChatSummary;
  initialMessages: ChatMessage[];
}) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [presence, setPresence] = useState<Presence[]>([]);
  const [input, setInput] = useState("");
  const [search, setSearch] = useState("");
  const [range, setRange] = useState<DateRange | undefined>(undefined);
  const [showDate, setShowDate] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [showGif, setShowGif] = useState(false);
  const [favorite, setFavorite] = useState<boolean>(!!summary?.favorite);
  const [connected, setConnected] = useState(false);
  const [typingUsers, setTypingUsers] = useState<Presence[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  const userQS = useMemo(
    () =>
      encodeURIComponent(
        JSON.stringify({ id: user.sub, email: user.email, name: user.name })
      ),
    [user]
  );

  const socket = usePartySocket({
    host: PARTYKIT_HOST,
    party: "chat",
    room: roomId,
    query: { user: userQS } as any,
    onOpen() {
      setConnected(true);
    },
    onClose() {
      setConnected(false);
    },
    onMessage(e) {
      try {
        const evt = JSON.parse(e.data);
        if (evt.type === "history") {
          setMessages(evt.messages ?? []);
        } else if (evt.type === "message") {
          setMessages((prev) => {
            if (prev.find((m) => m.id === evt.message.id)) return prev;
            return [...prev, evt.message];
          });
        } else if (evt.type === "presence-list") {
          setPresence(evt.users ?? []);
        } else if (evt.type === "presence") {
          setPresence((prev) => {
            if (evt.action === "join") {
              if (prev.find((u) => u.id === evt.user.id)) return prev;
              return [...prev, evt.user];
            }
            return prev.filter((u) => u.id !== evt.user.id);
          });
        } else if (evt.type === "typing") {
          setTypingUsers((prev) => {
            const others = prev.filter((u) => u.id !== evt.user.id);
            return evt.isTyping ? [...others, evt.user] : others;
          });
        }
      } catch {
        // ignore
      }
    },
  });

  // scroll to bottom on new messages
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages]);

  const participants = useMemo(
    () => summary?.participants ?? [user.email],
    [summary, user.email]
  );
  const roomTitle = summary?.title ?? roomId;

  const sendPayload = useCallback(
    (payload: any) => {
      socket?.send(
        JSON.stringify({
          ...payload,
          author: { id: user.sub, email: user.email, name: user.name },
          participants,
          roomTitle,
        })
      );
    },
    [socket, user, participants, roomTitle]
  );

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    sendPayload({ type: "send", messageType: "text", text: trimmed });
    setInput("");
  }

  function sendEmoji(emoji: string) {
    sendPayload({ type: "send", messageType: "emoji", text: emoji });
    setShowEmoji(false);
  }

  function sendGif(url: string) {
    sendPayload({ type: "send", messageType: "gif", text: "", gifUrl: url });
    setShowGif(false);
  }

  async function toggleFavorite() {
    const next = !favorite;
    setFavorite(next);
    await fetch(`/api/chats/${encodeURIComponent(roomId)}/favorite`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ favorite: next }),
    });
  }

  async function clearHistory() {
    if (
      !confirm(
        "Clear all chat history in this room? This cannot be undone and affects every participant."
      )
    )
      return;
    await fetch(`/api/chats/${encodeURIComponent(roomId)}/history`, {
      method: "DELETE",
    });
    setMessages([]);
  }

  const filteredMessages = useMemo(() => {
    let list = messages;
    if (range?.from) {
      const from = range.from.getTime();
      const to = (range.to ?? range.from).getTime() + 24 * 60 * 60 * 1000 - 1;
      list = list.filter((m) => m.createdAt >= from && m.createdAt <= to);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (m) =>
          m.text.toLowerCase().includes(q) ||
          m.author.email.toLowerCase().includes(q) ||
          m.author.name.toLowerCase().includes(q)
      );
    }
    return list;
  }, [messages, range, search]);

  const groupedMessages = useMemo(
    () => groupMessagesByDay(filteredMessages),
    [filteredMessages]
  );

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    } else {
      sendPayload({
        type: "typing",
        user: { id: user.sub, email: user.email, name: user.name },
        isTyping: true,
      });
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {}
  }

  return (
    <div className="flex-1 min-w-0 flex flex-col h-screen">
      <header className="flex items-center justify-between gap-3 px-6 h-14 border-b border-ink-100 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar email={roomTitle} size={30} />
          <div className="min-w-0">
            <div className="font-semibold text-ink-900 truncate">{roomTitle}</div>
            <div className="text-xs text-ink-500 truncate">
              {presence.length} online · {participants.length} members
              {connected ? "" : " · connecting…"}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <IconButton
            tooltip={favorite ? "Remove from favorites" : "Favorite this chat"}
            onClick={toggleFavorite}
          >
            <Star
              size={16}
              className={cn(favorite && "text-amber-500 fill-amber-400")}
            />
          </IconButton>
          <Popover.Root>
            <Popover.Trigger asChild>
              <button
                title="Participants"
                className="h-9 w-9 rounded-full text-ink-600 hover:bg-ink-100 inline-flex items-center justify-center"
              >
                <Users size={16} />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                className="z-50 bg-white rounded-2xl shadow-pop border border-ink-100 p-3 w-64"
                align="end"
                sideOffset={6}
              >
                <div className="text-xs uppercase tracking-wider text-ink-400 mb-2">
                  Members
                </div>
                <ul className="space-y-2">
                  {participants.map((p) => {
                    const live = presence.find((u) => u.email === p);
                    return (
                      <li key={p} className="flex items-center gap-2">
                        <div className="relative">
                          <Avatar email={p} size={26} />
                          <span
                            className={cn(
                              "absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white",
                              live ? "bg-brand-500" : "bg-ink-300"
                            )}
                          />
                        </div>
                        <span className="text-sm text-ink-800 truncate">
                          {p}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          <IconButton tooltip="Copy chat link" onClick={copyLink}>
            <Link2 size={16} />
          </IconButton>
          <IconButton tooltip="Clear history" onClick={clearHistory}>
            <Trash2 size={16} />
          </IconButton>
        </div>
      </header>

      <div className="border-b border-ink-100 bg-ink-50/40 px-6 py-2 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <SearchIcon
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search in this chat…"
            className="h-9 w-full pl-8 pr-3 rounded-full border border-ink-200 bg-white text-sm outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-400"
          />
        </div>
        <Popover.Root open={showDate} onOpenChange={setShowDate}>
          <Popover.Trigger asChild>
            <button
              className={cn(
                "inline-flex items-center gap-1.5 h-9 px-3 rounded-full border text-xs",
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
                : "Filter history by date"}
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              className="z-50 bg-white rounded-2xl shadow-pop border border-ink-100 p-3"
              sideOffset={6}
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
                  onClick={() => setShowDate(false)}
                  className="text-brand-600 hover:text-brand-700 font-medium"
                >
                  Done
                </button>
              </div>
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
        <div className="text-xs text-ink-400 ml-auto">
          {filteredMessages.length} of {messages.length} messages
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin bg-ink-50/30">
        <div className="max-w-3xl mx-auto px-6 py-6 space-y-6">
          {groupedMessages.length === 0 && (
            <div className="text-center text-ink-500 text-sm py-20">
              No messages yet — say hi 👋
            </div>
          )}
          {groupedMessages.map((g) => (
            <section key={g.label}>
              <div className="flex items-center gap-3 my-3">
                <div className="flex-1 h-px bg-ink-200/70" />
                <span className="text-xs uppercase tracking-wider text-ink-500">
                  {g.label}
                </span>
                <div className="flex-1 h-px bg-ink-200/70" />
              </div>
              <div className="space-y-2.5">
                {g.items.map((m, i) => {
                  const prev = g.items[i - 1];
                  const isMine = m.author.email === user.email;
                  const groupStart =
                    !prev ||
                    prev.author.email !== m.author.email ||
                    m.createdAt - prev.createdAt > 5 * 60 * 1000;
                  return (
                    <MessageBubble
                      key={m.id}
                      message={m}
                      isMine={isMine}
                      showHeader={groupStart}
                    />
                  );
                })}
              </div>
            </section>
          ))}
          {typingUsers.length > 0 && (
            <div className="text-xs text-ink-500 italic">
              {typingUsers.map((u) => u.name).join(", ")}{" "}
              {typingUsers.length === 1 ? "is" : "are"} typing…
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      <div className="border-t border-ink-100 bg-white px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-end gap-2 rounded-2xl border border-ink-200 bg-white px-2 py-1.5 shadow-soft focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-500/20">
          <Popover.Root open={showEmoji} onOpenChange={setShowEmoji}>
            <Popover.Trigger asChild>
              <button
                title="Emoji"
                className="h-9 w-9 rounded-full text-ink-500 hover:bg-ink-100 inline-flex items-center justify-center shrink-0"
              >
                <Smile size={18} />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                className="z-50"
                sideOffset={8}
                align="start"
              >
                <EmojiPicker
                  data={data}
                  onEmojiSelect={(e: any) => sendEmoji(e.native)}
                  theme="light"
                  previewPosition="none"
                />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          <Popover.Root open={showGif} onOpenChange={setShowGif}>
            <Popover.Trigger asChild>
              <button
                title="GIF"
                className="h-9 w-9 rounded-full text-ink-500 hover:bg-ink-100 inline-flex items-center justify-center shrink-0"
              >
                <Sticker size={18} />
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                className="z-50 bg-white rounded-2xl shadow-pop border border-ink-100 overflow-hidden"
                sideOffset={8}
                align="start"
              >
                <GifPicker
                  tenorApiKey={
                    process.env.NEXT_PUBLIC_TENOR_KEY ||
                    "AIzaSyAyimkuYQYF_FXVALexPuGQctUWRURdCYQ"
                  }
                  onGifClick={(tenorGif: any) => {
                    const url = tenorGif.url || tenorGif.preview?.url;
                    if (url) sendGif(url);
                  }}
                  theme={"light" as any}
                  width={350}
                  height={420}
                />
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={`Message ${roomTitle}`}
            rows={1}
            className="flex-1 min-w-0 bg-transparent resize-none outline-none px-1 py-2 text-sm text-ink-900 placeholder:text-ink-400 max-h-36"
          />
          <button
            title="Attach"
            className="h-9 w-9 rounded-full text-ink-500 hover:bg-ink-100 inline-flex items-center justify-center shrink-0"
          >
            <Paperclip size={18} />
          </button>
          <button
            onClick={() => send(input)}
            disabled={!input.trim()}
            title="Send"
            className="h-9 w-9 rounded-full inline-flex items-center justify-center shrink-0 bg-brand-500 text-white hover:bg-brand-600 disabled:bg-ink-200 disabled:text-ink-400"
          >
            <Send size={16} />
          </button>
        </div>
        <div className="max-w-3xl mx-auto mt-2 text-[11px] text-ink-400 flex items-center gap-2">
          <span
            className={cn(
              "inline-block w-1.5 h-1.5 rounded-full",
              connected ? "bg-brand-500" : "bg-ink-300"
            )}
          />
          {connected ? "Live connected via PartyKit" : "Connecting to room…"}
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  isMine,
  showHeader,
}: {
  message: ChatMessage;
  isMine: boolean;
  showHeader: boolean;
}) {
  return (
    <div className={cn("flex gap-2.5", isMine ? "flex-row-reverse" : "")}>
      <div className="w-8 shrink-0">
        {showHeader && <Avatar email={message.author.email} size={30} />}
      </div>
      <div className={cn("max-w-[78%] flex flex-col gap-1", isMine && "items-end")}>
        {showHeader && (
          <div className="text-xs text-ink-500 flex items-center gap-2">
            <span className="font-medium text-ink-700">
              {isMine ? "You" : message.author.name}
            </span>
            <span>{formatMessageTime(message.createdAt)}</span>
          </div>
        )}
        {message.type === "gif" && message.gifUrl ? (
          <img
            src={message.gifUrl}
            alt="gif"
            className="rounded-2xl max-h-64 max-w-full"
          />
        ) : message.type === "emoji" ? (
          <div className="text-4xl leading-none">{message.text}</div>
        ) : (
          <div
            className={cn(
              "rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap break-words",
              isMine
                ? "bg-brand-500 text-white rounded-tr-md"
                : "bg-white text-ink-900 border border-ink-100 rounded-tl-md"
            )}
          >
            {message.text}
          </div>
        )}
      </div>
    </div>
  );
}

function IconButton({
  children,
  onClick,
  tooltip,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  tooltip: string;
}) {
  return (
    <Tooltip.Provider delayDuration={200}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          <button
            onClick={onClick}
            className="h-9 w-9 rounded-full text-ink-600 hover:bg-ink-100 inline-flex items-center justify-center"
          >
            {children}
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            className="bg-ink-900 text-white text-xs rounded-md px-2 py-1"
            sideOffset={4}
          >
            {tooltip}
            <Tooltip.Arrow className="fill-ink-900" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

function groupMessagesByDay(
  messages: ChatMessage[]
): { label: string; items: ChatMessage[] }[] {
  const buckets: Record<string, ChatMessage[]> = {};
  const order: string[] = [];
  for (const m of messages) {
    const label = formatChatDay(m.createdAt);
    if (!buckets[label]) {
      buckets[label] = [];
      order.push(label);
    }
    buckets[label].push(m);
  }
  for (const k of order) buckets[k].sort((a, b) => a.createdAt - b.createdAt);
  return order.map((label) => ({ label, items: buckets[label] }));
}

export function _unused() {
  // prevent TS "unused import" warnings when certain features are conditionally rendered
  return formatRelativeTime(0);
}

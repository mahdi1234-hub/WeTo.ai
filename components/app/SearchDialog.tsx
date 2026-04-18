"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Fuse from "fuse.js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import type { ChatSummary } from "@/lib/types";
import { formatRelativeTime } from "@/lib/time";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  chats: ChatSummary[];
};

export function SearchDialog({ open, onOpenChange, chats }: Props) {
  const router = useRouter();
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!open) setQ("");
  }, [open]);

  const fuse = useMemo(
    () =>
      new Fuse(chats, {
        keys: [
          { name: "title", weight: 0.6 },
          { name: "preview", weight: 0.3 },
          { name: "participants", weight: 0.2 },
        ],
        threshold: 0.4,
        ignoreLocation: true,
      }),
    [chats]
  );

  const results = useMemo(() => {
    const trimmed = q.trim();
    if (!trimmed) {
      return [...chats].sort((a, b) => b.lastMessageAt - a.lastMessageAt).slice(0, 20);
    }
    return fuse.search(trimmed).map((r) => r.item);
  }, [q, fuse, chats]);

  function go(id: string) {
    onOpenChange(false);
    router.push(`/chat/${encodeURIComponent(id)}`);
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-ink-900/40 backdrop-blur-sm z-50" />
        <Dialog.Content className="fixed z-50 left-1/2 top-24 -translate-x-1/2 w-[min(640px,92vw)] bg-white rounded-2xl shadow-pop overflow-hidden">
          <Dialog.Title className="sr-only">Search your chats</Dialog.Title>
          <div className="flex items-center gap-2 px-4 border-b border-ink-100">
            <Search size={18} className="text-ink-400" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search chats by name, participant or message preview…"
              className="flex-1 h-14 bg-transparent outline-none text-ink-900 placeholder:text-ink-400"
            />
            <Dialog.Close
              className="text-ink-400 hover:text-ink-700"
              aria-label="Close"
            >
              <X size={18} />
            </Dialog.Close>
          </div>
          <div className="max-h-[50vh] overflow-y-auto scrollbar-thin">
            {results.length === 0 && (
              <div className="p-6 text-center text-ink-500 text-sm">
                No chats match “{q}”.
              </div>
            )}
            {results.map((r) => (
              <button
                key={r.roomId}
                onClick={() => go(r.roomId)}
                className="w-full text-left flex items-start gap-3 px-4 py-3 hover:bg-ink-50"
              >
                <div className="h-9 w-9 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center text-xs font-semibold shrink-0">
                  {r.title.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-medium text-ink-900 truncate">
                      {r.title}
                    </div>
                    <div className="text-xs text-ink-400 shrink-0">
                      {formatRelativeTime(r.lastMessageAt)}
                    </div>
                  </div>
                  <div className="text-sm text-ink-500 truncate">
                    {r.preview || r.participants.join(", ")}
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="px-4 py-2 text-xs text-ink-400 border-t border-ink-100 flex items-center justify-between">
            <span>
              Fuzzy search powered by{" "}
              <Link
                href="https://fusejs.io/"
                target="_blank"
                className="underline"
              >
                Fuse.js
              </Link>{" "}
              — no external API.
            </span>
            <span>esc to close</span>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";
import { CheckSquare } from "lucide-react";
import Link from "next/link";
import type { ChatSummary } from "@/lib/types";
import { formatRelativeTime } from "@/lib/time";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const res = await partyFetch("users", session.email);
  const data = res.ok
    ? ((await res.json()) as { chats: ChatSummary[] })
    : { chats: [] };
  const chats = data.chats.sort((a, b) => b.lastMessageAt - a.lastMessageAt);

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-semibold text-ink-900 tracking-tight flex items-center gap-2">
          <CheckSquare size={18} className="text-brand-500" /> Tasks & follow-ups
        </h1>
        <p className="text-sm text-ink-500 mt-1">
          Every chat you're part of — jump back in and catch up on what's
          waiting for your reply.
        </p>

        <div className="mt-6 divide-y divide-ink-100 border-t border-ink-100">
          {chats.length === 0 && (
            <div className="py-10 text-center text-ink-500 text-sm">
              You have no active chats yet.
            </div>
          )}
          {chats.map((c) => (
            <Link
              key={c.roomId}
              href={`/chat/${encodeURIComponent(c.roomId)}`}
              className="flex items-center gap-3 py-3 hover:bg-ink-50 px-2 -mx-2 rounded-lg"
            >
              <div className="h-9 w-9 rounded-full bg-brand-100 text-brand-700 inline-flex items-center justify-center text-xs font-semibold">
                {c.title.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-ink-900 truncate">{c.title}</div>
                <div className="text-sm text-ink-500 truncate">
                  {c.preview || c.participants.join(", ") || "No messages yet"}
                </div>
              </div>
              <div className="text-xs text-ink-400 whitespace-nowrap">
                {formatRelativeTime(c.lastMessageAt)}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

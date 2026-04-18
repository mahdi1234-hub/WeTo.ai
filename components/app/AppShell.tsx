"use client";

import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "./Sidebar";
import type { ChatSummary, SessionUser } from "@/lib/types";

export function AppShell({
  user,
  initialChats,
  children,
}: {
  user: SessionUser;
  initialChats: ChatSummary[];
  children: React.ReactNode;
}) {
  const [chats, setChats] = useState<ChatSummary[]>(initialChats);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/chats", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { chats: ChatSummary[] };
      setChats(
        [...data.chats].sort((a, b) => b.lastMessageAt - a.lastMessageAt)
      );
    } catch (e) {
      // ignore
    }
  }, []);

  // periodic refresh to keep chat list fresh across users
  useEffect(() => {
    const i = setInterval(refresh, 15000);
    return () => clearInterval(i);
  }, [refresh]);

  return (
    <div className="flex h-screen bg-white">
      <Sidebar user={user} chats={chats} onChatsChange={setChats} />
      <main className="flex-1 min-w-0 flex flex-col">{children}</main>
    </div>
  );
}

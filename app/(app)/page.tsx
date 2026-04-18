import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";
import { HomeView } from "@/components/app/HomeView";
import type { ChatSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadChats(email: string): Promise<ChatSummary[]> {
  try {
    const res = await partyFetch("users", email);
    if (!res.ok) return [];
    const data = (await res.json()) as { chats: ChatSummary[] };
    return (data.chats ?? []).sort(
      (a, b) => b.lastMessageAt - a.lastMessageAt
    );
  } catch {
    return [];
  }
}

export default async function HomePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const chats = await loadChats(session.email);
  return <HomeView user={session} chats={chats} />;
}

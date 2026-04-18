import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";
import { ChatRoom } from "@/components/app/ChatRoom";
import type { ChatMessage, ChatSummary } from "@/lib/types";

export const dynamic = "force-dynamic";

async function loadRoom(email: string, id: string) {
  const [chatsRes, historyRes] = await Promise.all([
    partyFetch("users", email),
    partyFetch("chat", id),
  ]);
  const chats = chatsRes.ok
    ? ((await chatsRes.json()) as { chats: ChatSummary[] }).chats
    : [];
  const messages = historyRes.ok
    ? ((await historyRes.json()) as { messages: ChatMessage[] }).messages
    : [];
  const summary = chats.find((c) => c.roomId === id);
  return { summary, messages };
}

export default async function ChatPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { summary, messages } = await loadRoom(session.email, params.id);
  return (
    <ChatRoom
      user={session}
      roomId={params.id}
      summary={summary}
      initialMessages={messages}
    />
  );
}

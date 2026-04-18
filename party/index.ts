import type * as Party from "partykit/server";

type ChatMessage = {
  id: string;
  roomId: string;
  author: { id: string; email: string; name: string };
  text: string;
  type: "text" | "emoji" | "gif";
  gifUrl?: string;
  createdAt: number;
};

type PresenceUser = { id: string; email: string; name: string };

// Default party: per-conversation chat room. Each room stores its own message history.
export default class ChatRoomServer implements Party.Server {
  constructor(readonly room: Party.Room) {}

  options: Party.ServerOptions = { hibernate: true };

  async onStart() {
    // nothing on start, history loaded lazily
  }

  async onConnect(conn: Party.Connection, ctx: Party.ConnectionContext) {
    const url = new URL(ctx.request.url);
    const userJson = url.searchParams.get("user");
    const user: PresenceUser = userJson
      ? JSON.parse(decodeURIComponent(userJson))
      : { id: conn.id, email: "guest@weto.ai", name: "Guest" };
    conn.setState({ user });

    // send history to the new connection
    const history = await this.getHistory();
    conn.send(JSON.stringify({ type: "history", messages: history }));

    // broadcast presence join
    this.room.broadcast(
      JSON.stringify({ type: "presence", action: "join", user }),
      [conn.id]
    );

    // send current presence list back to this connection
    const peers: PresenceUser[] = [];
    for (const c of this.room.getConnections<{ user: PresenceUser }>()) {
      const st = c.state;
      if (st?.user) peers.push(st.user);
    }
    conn.send(JSON.stringify({ type: "presence-list", users: peers }));
  }

  async onClose(conn: Party.Connection) {
    const state = conn.state as { user?: PresenceUser } | null;
    if (state?.user) {
      this.room.broadcast(
        JSON.stringify({ type: "presence", action: "leave", user: state.user })
      );
    }
  }

  async onMessage(message: string, sender: Party.Connection) {
    let parsed: any;
    try {
      parsed = JSON.parse(message);
    } catch {
      return;
    }
    if (parsed.type === "send") {
      const msg: ChatMessage = {
        id: crypto.randomUUID(),
        roomId: this.room.id,
        author: parsed.author,
        text: parsed.text ?? "",
        type: parsed.messageType ?? "text",
        gifUrl: parsed.gifUrl,
        createdAt: Date.now(),
      };
      await this.appendMessage(msg);
      this.room.broadcast(JSON.stringify({ type: "message", message: msg }));

      // notify per-user index rooms so chat list is up to date
      try {
        const participants: string[] = parsed.participants ?? [];
        await Promise.all(
          participants.map(async (email: string) => {
            const userRoom = this.room.context.parties.users.get(email);
            await userRoom.fetch({
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({
                kind: "chat-update",
                roomId: this.room.id,
                preview: msg.text || (msg.type === "gif" ? "[GIF]" : ""),
                title: parsed.roomTitle ?? this.room.id,
                participants,
                lastMessageAt: msg.createdAt,
              }),
            });
          })
        );
      } catch (e) {
        console.error("user index update failed", e);
      }
    } else if (parsed.type === "typing") {
      this.room.broadcast(
        JSON.stringify({
          type: "typing",
          user: parsed.user,
          isTyping: parsed.isTyping,
        }),
        [sender.id]
      );
    }
  }

  async getHistory(): Promise<ChatMessage[]> {
    const raw = (await this.room.storage.get<ChatMessage[]>("messages")) ?? [];
    return raw;
  }

  async appendMessage(msg: ChatMessage) {
    const history = await this.getHistory();
    history.push(msg);
    // Keep last 1000 messages per room
    const trimmed = history.slice(-1000);
    await this.room.storage.put("messages", trimmed);
  }

  // HTTP endpoint to fetch history from server components / API routes
  async onRequest(req: Party.Request) {
    if (req.method === "GET") {
      const history = await this.getHistory();
      return new Response(JSON.stringify({ messages: history }), {
        headers: { "content-type": "application/json" },
      });
    }
    if (req.method === "DELETE") {
      await this.room.storage.delete("messages");
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "content-type": "application/json" },
      });
    }
    return new Response("Method not allowed", { status: 405 });
  }
}

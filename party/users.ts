import type * as Party from "partykit/server";

type ChatSummary = {
  roomId: string;
  title: string;
  participants: string[];
  preview: string;
  lastMessageAt: number;
  favorite?: boolean;
};

type OtpRecord = { code: string; expiresAt: number };

// Per-user party (keyed by email). Stores the user's chat list, favorites, and pending OTP.
export default class UsersServer implements Party.Server {
  constructor(readonly room: Party.Room) {}

  options: Party.ServerOptions = { hibernate: true };

  async list(): Promise<ChatSummary[]> {
    return (await this.room.storage.get<ChatSummary[]>("chats")) ?? [];
  }

  async save(list: ChatSummary[]) {
    await this.room.storage.put("chats", list);
  }

  async onRequest(req: Party.Request) {
    if (req.method === "GET") {
      const list = await this.list();
      return new Response(JSON.stringify({ chats: list }), {
        headers: { "content-type": "application/json" },
      });
    }
    if (req.method === "POST") {
      const body = await req.json<any>();
      const list = await this.list();

      if (body.kind === "chat-update") {
        const existing = list.find((c) => c.roomId === body.roomId);
        if (existing) {
          existing.preview = body.preview;
          existing.lastMessageAt = body.lastMessageAt;
          existing.title = body.title;
          existing.participants = body.participants;
        } else {
          list.push({
            roomId: body.roomId,
            title: body.title,
            participants: body.participants,
            preview: body.preview,
            lastMessageAt: body.lastMessageAt,
            favorite: false,
          });
        }
        await this.save(list);
        return Response.json({ ok: true });
      }

      if (body.kind === "favorite") {
        const existing = list.find((c) => c.roomId === body.roomId);
        if (existing) existing.favorite = !!body.favorite;
        await this.save(list);
        return Response.json({ ok: true });
      }

      if (body.kind === "create") {
        const exists = list.find((c) => c.roomId === body.roomId);
        if (!exists) {
          list.push({
            roomId: body.roomId,
            title: body.title,
            participants: body.participants,
            preview: "",
            lastMessageAt: Date.now(),
            favorite: false,
          });
          await this.save(list);
        }
        return Response.json({ ok: true });
      }

      if (body.kind === "delete") {
        const next = list.filter((c) => c.roomId !== body.roomId);
        await this.save(next);
        return Response.json({ ok: true });
      }

      if (body.kind === "otp-set") {
        const rec: OtpRecord = {
          code: String(body.code),
          expiresAt: Number(body.expiresAt),
        };
        await this.room.storage.put("otp", rec);
        return Response.json({ ok: true });
      }

      if (body.kind === "otp-verify") {
        const rec = await this.room.storage.get<OtpRecord>("otp");
        if (!rec) return Response.json({ ok: false });
        if (Date.now() > rec.expiresAt) {
          await this.room.storage.delete("otp");
          return Response.json({ ok: false });
        }
        if (rec.code !== String(body.code)) {
          return Response.json({ ok: false });
        }
        await this.room.storage.delete("otp");
        return Response.json({ ok: true });
      }
    }
    return new Response("Method not allowed", { status: 405 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";

export const runtime = "nodejs";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const res = await partyFetch("users", session.email);
  const data = res.ok ? await res.json() : { chats: [] };
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json()) as {
    roomId?: string;
    title?: string;
    participants?: string[];
  };
  const roomId = body.roomId?.trim();
  const title = body.title?.trim() || roomId || "New chat";
  const participants = (body.participants ?? []).map((p) =>
    p.trim().toLowerCase()
  );
  if (!roomId) {
    return NextResponse.json({ error: "roomId required" }, { status: 400 });
  }
  if (!participants.includes(session.email)) participants.push(session.email);

  // Create entry for every participant so it shows up in their sidebar.
  await Promise.all(
    participants.map((email) =>
      partyFetch("users", email, {
        method: "POST",
        body: JSON.stringify({
          kind: "create",
          roomId,
          title,
          participants,
        }),
      })
    )
  );
  return NextResponse.json({ ok: true, roomId, title, participants });
}

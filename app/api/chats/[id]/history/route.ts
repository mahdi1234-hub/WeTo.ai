import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";

export const runtime = "nodejs";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const res = await partyFetch("chat", params.id);
  const data = res.ok ? await res.json() : { messages: [] };
  return NextResponse.json(data);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const res = await partyFetch("chat", params.id, { method: "DELETE" });
  return NextResponse.json(await res.json().catch(() => ({ ok: true })));
}

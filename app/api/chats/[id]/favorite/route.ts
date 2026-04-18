import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";

export const runtime = "nodejs";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { favorite?: boolean };
  const favorite = !!body.favorite;
  await partyFetch("users", session.email, {
    method: "POST",
    body: JSON.stringify({ kind: "favorite", roomId: params.id, favorite }),
  });
  return NextResponse.json({ ok: true, favorite });
}

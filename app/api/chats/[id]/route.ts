import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { partyFetch } from "@/lib/partykit";

export const runtime = "nodejs";

// Remove chat from the current user's list only.
export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  await partyFetch("users", session.email, {
    method: "POST",
    body: JSON.stringify({ kind: "delete", roomId: params.id }),
  });
  return NextResponse.json({ ok: true });
}

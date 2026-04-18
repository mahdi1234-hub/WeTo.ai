"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { ChatSummary, SessionUser } from "@/lib/types";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  user: SessionUser;
  onCreated: (summary: ChatSummary) => void;
};

export function NewChatDialog({ open, onOpenChange, user, onCreated }: Props) {
  const [title, setTitle] = useState("");
  const [invitees, setInvitees] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function generateRoomId(baseTitle: string): string {
    const slug = baseTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40);
    const rnd = Math.random().toString(36).slice(2, 8);
    return slug ? `${slug}-${rnd}` : `room-${rnd}`;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError("Give your chat a name.");
      return;
    }
    setLoading(true);
    try {
      const participants = invitees
        .split(/[,\s;]+/)
        .map((s) => s.trim().toLowerCase())
        .filter((s) => s && /@/.test(s));
      if (!participants.includes(user.email)) participants.push(user.email);
      const roomId = generateRoomId(title);

      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ roomId, title: title.trim(), participants }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create chat");

      onCreated({
        roomId: data.roomId,
        title: data.title,
        participants: data.participants,
        preview: "",
        lastMessageAt: Date.now(),
        favorite: false,
      });
      setTitle("");
      setInvitees("");
      onOpenChange(false);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-ink-900/40 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(480px,92vw)] bg-white rounded-2xl shadow-pop p-6 data-[state=open]:animate-in data-[state=open]:zoom-in-95">
          <div className="flex items-start justify-between">
            <div>
              <Dialog.Title className="text-lg font-semibold text-ink-900">
                Start a new chat
              </Dialog.Title>
              <Dialog.Description className="text-sm text-ink-500 mt-1">
                Anyone with the room link can join and chat in real time.
              </Dialog.Description>
            </div>
            <Dialog.Close className="text-ink-400 hover:text-ink-700" aria-label="Close">
              <X size={18} />
            </Dialog.Close>
          </div>

          <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-ink-600">
                Chat name
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Team standup, Project Atlas, coffee chat…"
                className="mt-1"
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-600">
                Invite by email{" "}
                <span className="text-ink-400 font-normal">(optional)</span>
              </label>
              <Input
                value={invitees}
                onChange={(e) => setInvitees(e.target.value)}
                placeholder="alice@example.com, bob@example.com"
                className="mt-1"
              />
              <p className="text-xs text-ink-400 mt-1">
                Separate emails with commas. They'll see this chat once they
                sign in to WeTo.ai with that email.
              </p>
            </div>

            {error && (
              <div className="text-sm text-red-600 bg-red-50 rounded-lg px-3 py-2">
                {error}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="brand" disabled={loading}>
                {loading ? "Creating…" : "Create & open chat"}
              </Button>
            </div>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

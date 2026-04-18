"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Home,
  MessageCircle,
  Bell,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  Search,
  Plus,
  Users,
  Hash,
  AtSign,
  Clapperboard,
  Sticker,
  Smile,
  Star,
  LogOut,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import type { ChatSummary, SessionUser } from "@/lib/types";
import { NewChatDialog } from "./NewChatDialog";
import { SearchDialog } from "./SearchDialog";

type Props = {
  user: SessionUser;
  chats: ChatSummary[];
  onChatsChange: (next: ChatSummary[]) => void;
};

export function Sidebar({ user, chats, onChatsChange }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [toolsOpen, setToolsOpen] = useState(true);
  const [objectsOpen, setObjectsOpen] = useState(true);
  const [favoritesOpen, setFavoritesOpen] = useState(true);
  const [newOpen, setNewOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const favoriteChats = useMemo(
    () => chats.filter((c) => c.favorite),
    [chats]
  );

  const notifCount = 0; // placeholder badge number
  const taskCount = chats.length;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  async function toggleFavorite(c: ChatSummary) {
    const favorite = !c.favorite;
    onChatsChange(
      chats.map((x) => (x.roomId === c.roomId ? { ...x, favorite } : x))
    );
    await fetch(`/api/chats/${encodeURIComponent(c.roomId)}/favorite`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ favorite }),
    });
  }

  async function deleteChat(c: ChatSummary) {
    if (!confirm(`Remove “${c.title}” from your list?`)) return;
    onChatsChange(chats.filter((x) => x.roomId !== c.roomId));
    await fetch(`/api/chats/${encodeURIComponent(c.roomId)}`, {
      method: "DELETE",
    });
    if (pathname?.startsWith(`/chat/${c.roomId}`)) router.push("/");
  }

  return (
    <aside className="h-screen w-[260px] shrink-0 border-r border-ink-100 bg-white flex flex-col">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Logo />
        <div className="flex items-center gap-1">
          <button
            onClick={() => setSearchOpen(true)}
            className="h-8 w-8 rounded-full text-ink-600 hover:bg-ink-100 inline-flex items-center justify-center"
            title="Search"
            aria-label="Search"
          >
            <Search size={16} />
          </button>
          <button
            onClick={() => setNewOpen(true)}
            className="h-8 w-8 rounded-full bg-ink-900 text-white hover:bg-ink-800 inline-flex items-center justify-center"
            title="New chat"
            aria-label="New chat"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      <nav className="px-2 pt-2 pb-1 text-sm">
        <NavLink href="/" icon={<Home size={17} />} active={pathname === "/"}>
          Home
        </NavLink>
        <NavLink
          href="/chats"
          icon={<MessageCircle size={17} />}
          active={pathname?.startsWith("/chats") || pathname?.startsWith("/chat/")}
        >
          Chats
        </NavLink>
        <NavLink
          href="/notifications"
          icon={<Bell size={17} />}
          badge={notifCount || undefined}
          active={pathname === "/notifications"}
        >
          Notifications
        </NavLink>
        <NavLink
          href="/tasks"
          icon={<CheckSquare size={17} />}
          badge={taskCount || undefined}
          active={pathname === "/tasks"}
        >
          Tasks
        </NavLink>
      </nav>

      <div className="px-3 pt-3 text-sm scrollbar-thin overflow-y-auto flex-1">
        <SectionHeader
          label="Tools"
          open={toolsOpen}
          onToggle={() => setToolsOpen(!toolsOpen)}
        />
        {toolsOpen && (
          <div className="mt-1 mb-3 space-y-0.5">
            <SidebarItem icon={<Smile size={15} />} label="Emoji" disabled />
            <SidebarItem icon={<Sticker size={15} />} label="GIFs" disabled />
            <SidebarItem
              icon={<Clapperboard size={15} />}
              label="Icons"
              disabled
            />
          </div>
        )}

        <SectionHeader
          label="Rooms"
          open={objectsOpen}
          onToggle={() => setObjectsOpen(!objectsOpen)}
        />
        {objectsOpen && (
          <div className="mt-1 mb-3 space-y-0.5">
            <SidebarLink
              href="/chats?filter=direct"
              icon={<AtSign size={15} />}
              label="Direct"
              active={pathname === "/chats" || pathname === "/chats/direct"}
            />
            <SidebarLink
              href="/chats?filter=groups"
              icon={<Users size={15} />}
              label="Groups"
            />
            <SidebarLink
              href="/chats?filter=channels"
              icon={<Hash size={15} />}
              label="Channels"
            />
          </div>
        )}

        <SectionHeader
          label="Favorites"
          open={favoritesOpen}
          onToggle={() => setFavoritesOpen(!favoritesOpen)}
        />
        {favoritesOpen && (
          <div className="mt-1 space-y-0.5">
            {favoriteChats.length === 0 && (
              <p className="text-xs text-ink-400 px-2 py-1">
                Star a chat to pin it here.
              </p>
            )}
            {favoriteChats.map((c) => (
              <div
                key={c.roomId}
                className={cn(
                  "group flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-ink-100",
                  pathname === `/chat/${c.roomId}` && "bg-ink-100"
                )}
              >
                <Star
                  size={14}
                  className="text-amber-500 fill-amber-400 shrink-0"
                />
                <Link
                  href={`/chat/${encodeURIComponent(c.roomId)}`}
                  className="flex-1 truncate text-ink-800"
                  title={c.title}
                >
                  {c.title}
                </Link>
                <button
                  onClick={() => toggleFavorite(c)}
                  className="opacity-0 group-hover:opacity-100 text-ink-400 hover:text-ink-700"
                  title="Unstar"
                >
                  <Star size={13} />
                </button>
                <button
                  onClick={() => deleteChat(c)}
                  className="opacity-0 group-hover:opacity-100 text-ink-400 hover:text-red-600"
                  title="Remove"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-ink-100 px-3 py-3 flex items-center gap-2.5">
        <Avatar email={user.email} size={32} />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium text-ink-900 truncate">
            {user.name}
          </div>
          <div className="text-xs text-ink-500 truncate">{user.email}</div>
        </div>
        <button
          onClick={logout}
          className="h-8 w-8 rounded-full text-ink-500 hover:text-ink-800 hover:bg-ink-100 inline-flex items-center justify-center"
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={15} />
        </button>
      </div>

      <NewChatDialog
        open={newOpen}
        onOpenChange={setNewOpen}
        user={user}
        onCreated={(summary) => {
          onChatsChange([
            summary,
            ...chats.filter((c) => c.roomId !== summary.roomId),
          ]);
          router.push(`/chat/${encodeURIComponent(summary.roomId)}`);
        }}
      />
      <SearchDialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        chats={chats}
      />
    </aside>
  );
}

function NavLink({
  href,
  icon,
  children,
  badge,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  badge?: number;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg my-0.5 text-ink-700 hover:bg-ink-100",
        active && "bg-ink-100 text-ink-900 font-medium"
      )}
    >
      <span className="text-ink-600">{icon}</span>
      <span className="flex-1">{children}</span>
      {typeof badge === "number" && (
        <span className="text-[11px] bg-ink-200 text-ink-700 rounded-full px-1.5 py-0.5 tabular-nums">
          {badge}
        </span>
      )}
    </Link>
  );
}

function SectionHeader({
  label,
  open,
  onToggle,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center gap-1 px-1.5 py-1 text-[11px] uppercase tracking-wider text-ink-500 hover:text-ink-700"
    >
      {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
      <span>{label}</span>
    </button>
  );
}

function SidebarItem({
  icon,
  label,
  disabled,
}: {
  icon: React.ReactNode;
  label: string;
  disabled?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-ink-700",
        disabled ? "opacity-60 cursor-default" : "hover:bg-ink-100"
      )}
    >
      <span className="text-ink-500">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

function SidebarLink({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-ink-700 hover:bg-ink-100",
        active && "bg-ink-100 text-ink-900"
      )}
    >
      <span className="text-ink-500">{icon}</span>
      <span>{label}</span>
    </Link>
  );
}

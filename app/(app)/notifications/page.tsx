import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { Bell } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-semibold text-ink-900 tracking-tight flex items-center gap-2">
          <Bell size={18} className="text-brand-500" /> Notifications
        </h1>
        <p className="text-sm text-ink-500 mt-1">
          Mentions, new-chat invites and room updates will land here. We'll add
          per-user push notifications in a future release.
        </p>
        <div className="mt-8 rounded-2xl border border-dashed border-ink-200 p-10 text-center text-ink-500">
          Nothing new yet. Real-time chat notifications will appear here.
        </div>
      </div>
    </div>
  );
}

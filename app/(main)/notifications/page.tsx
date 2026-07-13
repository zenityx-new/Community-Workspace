import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth/session";
import { listNotifications } from "@/lib/data/notifications";
import { NotificationItem } from "@/components/notification/NotificationItem";
import { MarkAllReadButton } from "@/components/notification/MarkAllReadButton";
import { SetupNotice } from "@/components/ui/SetupNotice";

export const metadata: Metadata = { title: "การแจ้งเตือน" };
export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  let items;
  try {
    items = await listNotifications(profile.id);
  } catch (error) {
    return <SetupNotice error={error} />;
  }

  const hasUnread = items.some((i) => !i.notification.isRead);

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">การแจ้งเตือน</h1>
        {hasUnread && <MarkAllReadButton />}
      </div>

      {items.length === 0 ? (
        <p className="py-12 text-center text-sm text-zinc-400">ยังไม่มีการแจ้งเตือน</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <NotificationItem key={item.notification.id} item={item} />
          ))}
        </ul>
      )}
    </div>
  );
}

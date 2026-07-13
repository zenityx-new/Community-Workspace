"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { markNotificationRead } from "@/app/actions/notification";
import { timeAgo } from "@/lib/utils";
import type { NotificationWithMeta } from "@/lib/data/notifications";

const typeMessages: Record<string, string> = {
  like_post: "ถูกใจโพสของคุณ",
  like_comment: "ถูกใจคอมเมนต์ของคุณ",
  comment: "คอมเมนต์ในโพสของคุณ",
  reply: "ตอบกลับคอมเมนต์ของคุณ",
  mention: "พูดถึงคุณ",
  follow: "เริ่มติดตามคุณ",
  join_request: "ส่งคำขอเข้าร่วม Work Space ของคุณ",
  join_approved: "อนุมัติคำขอเข้าร่วม Work Space ของคุณแล้ว",
};

export function NotificationItem({ item }: { item: NotificationWithMeta }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const { notification, actor, link } = item;

  function handleClick() {
    startTransition(async () => {
      if (!notification.isRead) await markNotificationRead(notification.id);
      router.push(link);
    });
  }

  return (
    <li>
      <button
        onClick={handleClick}
        className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition hover:border-indigo-300 dark:hover:border-indigo-700 ${
          notification.isRead
            ? "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900"
            : "border-indigo-200 bg-indigo-50/60 dark:border-indigo-900 dark:bg-indigo-950/40"
        }`}
      >
        <Avatar name={actor.displayName} src={actor.avatarUrl} size="sm" />
        <div className="min-w-0 flex-1">
          <p className="text-sm">
            <span className="font-semibold">{actor.displayName}</span>{" "}
            <span className="text-zinc-600 dark:text-zinc-400">
              {typeMessages[notification.type] ?? notification.type}
            </span>
          </p>
          <p className="mt-0.5 text-xs text-zinc-400" suppressHydrationWarning>
            {timeAgo(notification.createdAt)}
          </p>
        </div>
        {!notification.isRead && (
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-indigo-500" />
        )}
      </button>
    </li>
  );
}

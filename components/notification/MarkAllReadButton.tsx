"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { markAllNotificationsRead } from "@/app/actions/notification";

export function MarkAllReadButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await markAllNotificationsRead();
          router.refresh();
        })
      }
      className="text-sm text-indigo-600 hover:underline disabled:opacity-50 dark:text-indigo-400"
    >
      {pending ? "กำลังอัปเดต..." : "อ่านทั้งหมดแล้ว"}
    </button>
  );
}

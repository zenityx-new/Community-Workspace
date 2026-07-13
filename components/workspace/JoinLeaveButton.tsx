"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { joinWorkspace, leaveWorkspace } from "@/app/actions/workspace";

type JoinLeaveButtonProps = {
  workspaceId: string;
  visibility: "public" | "private";
  membershipStatus: "none" | "active" | "pending" | "banned";
  isOwner: boolean;
  isLoggedIn: boolean;
};

export function JoinLeaveButton({
  workspaceId,
  visibility,
  membershipStatus,
  isOwner,
  isLoggedIn,
}: JoinLeaveButtonProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (isOwner) return null;
  if (membershipStatus === "banned") {
    return <p className="text-xs text-red-500">คุณถูกแบนจาก Work Space นี้</p>;
  }

  const isMember = membershipStatus === "active";
  const isPending = membershipStatus === "pending";

  function handleClick() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    setError(null);
    startTransition(async () => {
      // active = ออกจากกลุ่ม, pending = ยกเลิกคำขอ, none = เข้าร่วม/ส่งคำขอ
      const result =
        isMember || isPending
          ? await leaveWorkspace(workspaceId)
          : await joinWorkspace(workspaceId);
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  const label = pending
    ? "..."
    : isMember
      ? "ออกจาก Work Space"
      : isPending
        ? "รออนุมัติ · ยกเลิกคำขอ"
        : visibility === "private"
          ? "ส่งคำขอเข้าร่วม"
          : "เข้าร่วม";

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={handleClick}
        disabled={pending}
        className={
          isMember || isPending
            ? "rounded-full border border-zinc-300 px-4 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
            : "rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        }
      >
        {label}
      </button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

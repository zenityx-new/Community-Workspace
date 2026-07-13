"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  approveJoinRequest,
  rejectJoinRequest,
  setMemberRole,
  removeMember,
  banMember,
  unbanMember,
} from "@/app/actions/members";
import type { ActionResult } from "@/lib/types";

type MemberActionsProps = {
  membershipId: string;
  role: "owner" | "moderator" | "member";
  status: "active" | "pending" | "banned";
  viewerIsOwner: boolean;
};

const btnClass =
  "rounded-full border border-zinc-300 px-3 py-1 text-xs hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800";
const primaryBtnClass =
  "rounded-full bg-indigo-600 px-3 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50";
const dangerBtnClass =
  "rounded-full border border-red-300 px-3 py-1 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-800 dark:hover:bg-red-950";

export function MemberActions({ membershipId, role, status, viewerIsOwner }: MemberActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // owner ไม่มีปุ่มจัดการ / moderator ถูกจัดการได้โดย owner เท่านั้น
  if (role === "owner") return null;
  if (role === "moderator" && !viewerIsOwner) return null;

  function run(action: () => Promise<ActionResult>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return;
    setError(null);
    startTransition(async () => {
      const result = await action();
      if (!result.success) setError(result.error);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-1.5">
        {status === "pending" && (
          <>
            <button
              disabled={pending}
              onClick={() => run(() => approveJoinRequest(membershipId))}
              className={primaryBtnClass}
            >
              อนุมัติ
            </button>
            <button
              disabled={pending}
              onClick={() => run(() => rejectJoinRequest(membershipId))}
              className={btnClass}
            >
              ปฏิเสธ
            </button>
          </>
        )}

        {status === "active" && (
          <>
            {viewerIsOwner &&
              (role === "member" ? (
                <button
                  disabled={pending}
                  onClick={() => run(() => setMemberRole(membershipId, "moderator"))}
                  className={btnClass}
                >
                  ตั้งเป็น Moderator
                </button>
              ) : (
                <button
                  disabled={pending}
                  onClick={() => run(() => setMemberRole(membershipId, "member"))}
                  className={btnClass}
                >
                  ถอดจาก Moderator
                </button>
              ))}
            <button
              disabled={pending}
              onClick={() =>
                run(() => removeMember(membershipId), "ยืนยันลบสมาชิกรายนี้ออกจาก Work Space?")
              }
              className={btnClass}
            >
              ลบออก
            </button>
            <button
              disabled={pending}
              onClick={() =>
                run(() => banMember(membershipId), "ยืนยันแบนสมาชิกรายนี้? เขาจะเข้าร่วมใหม่ไม่ได้จนกว่าจะปลดแบน")
              }
              className={dangerBtnClass}
            >
              แบน
            </button>
          </>
        )}

        {status === "banned" && (
          <button
            disabled={pending}
            onClick={() => run(() => unbanMember(membershipId))}
            className={btnClass}
          >
            ปลดแบน
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

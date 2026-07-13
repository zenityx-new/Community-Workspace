"use client";

import { useState, useTransition } from "react";
import { deleteWorkspace } from "@/app/actions/workspace";

export function DeleteWorkspaceButton({ workspaceId }: { workspaceId: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <button
        onClick={() => setConfirming(true)}
        className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:border-red-800 dark:hover:bg-red-950"
      >
        ลบ Work Space นี้
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-red-300 p-4 dark:border-red-800">
      <p className="text-sm font-medium text-red-600 dark:text-red-400">
        ยืนยันการลบ? โพสและคอมเมนต์ทั้งหมดจะหายถาวร
      </p>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <div className="flex gap-2">
        <button
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const result = await deleteWorkspace(workspaceId);
              if (!result.success) setError(result.error);
            })
          }
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {pending ? "กำลังลบ..." : "ยืนยันลบ"}
        </button>
        <button
          onClick={() => setConfirming(false)}
          className="rounded-lg border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700"
        >
          ยกเลิก
        </button>
      </div>
    </div>
  );
}

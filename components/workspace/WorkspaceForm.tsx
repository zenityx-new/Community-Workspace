"use client";

import { useActionState } from "react";
import { GlobeIcon, LockIcon } from "@/components/ui/icons";
import type { ActionResult } from "@/lib/types";
import type { Workspace } from "@/db/schema";

type WorkspaceFormProps = {
  action: (prevState: ActionResult | null, formData: FormData) => Promise<ActionResult>;
  workspace?: Workspace;
  submitLabel: string;
};

export function WorkspaceForm({ action, workspace, submitLabel }: WorkspaceFormProps) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.success && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-600 dark:bg-green-950 dark:text-green-400">
          บันทึกเรียบร้อยแล้ว
        </p>
      )}

      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          ชื่อ Work Space *
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={100}
          defaultValue={workspace?.name}
          placeholder="เช่น ชมรมคนรัก Next.js"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          คำอธิบาย
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={1000}
          defaultValue={workspace?.description ?? ""}
          placeholder="Work Space นี้เกี่ยวกับอะไร"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <fieldset>
        <legend className="mb-1 block text-sm font-medium">ความเป็นส่วนตัว</legend>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-zinc-300 p-3 text-sm has-checked:border-indigo-500 has-checked:bg-indigo-50 dark:border-zinc-700 dark:has-checked:bg-indigo-950">
            <input
              type="radio"
              name="visibility"
              value="public"
              defaultChecked={(workspace?.visibility ?? "public") === "public"}
              className="mt-0.5"
            />
            <span>
              <span className="flex items-center gap-1.5 font-medium">
                <GlobeIcon className="h-4 w-4" /> สาธารณะ
              </span>
              <span className="block text-xs text-zinc-500">
                ใครก็เห็นโพสได้ และเข้าร่วมได้ทันที
              </span>
            </span>
          </label>
          <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-zinc-300 p-3 text-sm has-checked:border-indigo-500 has-checked:bg-indigo-50 dark:border-zinc-700 dark:has-checked:bg-indigo-950">
            <input
              type="radio"
              name="visibility"
              value="private"
              defaultChecked={workspace?.visibility === "private"}
              className="mt-0.5"
            />
            <span>
              <span className="flex items-center gap-1.5 font-medium">
                <LockIcon className="h-4 w-4" /> ส่วนตัว
              </span>
              <span className="block text-xs text-zinc-500">
                เห็นโพสได้เฉพาะสมาชิก — เข้าร่วมต้องส่งคำขอรออนุมัติ
              </span>
            </span>
          </label>
        </div>
      </fieldset>

      <div>
        <label htmlFor="rules" className="mb-1 block text-sm font-medium">
          กฎของ Work Space
        </label>
        <textarea
          id="rules"
          name="rules"
          rows={4}
          maxLength={5000}
          defaultValue={workspace?.rules ?? ""}
          placeholder="เช่น 1. ห้ามโพสขายของ 2. เคารพความเห็นต่าง"
          className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {pending ? "กำลังบันทึก..." : submitLabel}
      </button>
    </form>
  );
}

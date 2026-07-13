"use client";

import { useRef, useState, useTransition } from "react";
import { createPost } from "@/app/actions/post";

export function PostForm({ workspaceId }: { workspaceId: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createPost(null, formData);
      if (!result.success) {
        setError(result.error);
      } else {
        formRef.current?.reset();
      }
    });
  }

  return (
    <form
      ref={formRef}
      action={handleSubmit}
      className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <input type="hidden" name="workspaceId" value={workspaceId} />
      <textarea
        name="content"
        rows={3}
        required
        maxLength={10000}
        placeholder="คุณกำลังคิดอะไรอยู่..."
        className="w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
      />
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
      <div className="mt-2 flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-indigo-600 px-5 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          {pending ? "กำลังโพส..." : "โพส"}
        </button>
      </div>
    </form>
  );
}

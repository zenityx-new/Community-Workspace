"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { createComment } from "@/app/actions/comment";

type CommentFormProps = {
  postId: string;
  isLoggedIn: boolean;
  parentCommentId?: string;
  placeholder?: string;
  autoFocus?: boolean;
  onDone?: () => void;
};

export function CommentForm({
  postId,
  isLoggedIn,
  parentCommentId,
  placeholder = "เขียนคอมเมนต์...",
  autoFocus = false,
  onDone,
}: CommentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!isLoggedIn) {
    // ฟอร์ม reply ไม่ต้องโชว์กล่องชวน login ซ้ำ (กล่องหลักมีอยู่แล้ว)
    if (parentCommentId) return null;
    return (
      <p className="rounded-lg bg-zinc-50 px-4 py-3 text-sm text-zinc-500 dark:bg-zinc-800">
        <Link href="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
          เข้าสู่ระบบ
        </Link>{" "}
        เพื่อร่วมคอมเมนต์
      </p>
    );
  }

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createComment(null, formData);
      if (!result.success) setError(result.error);
      else {
        formRef.current?.reset();
        onDone?.();
      }
    });
  }

  return (
    <form ref={formRef} action={handleSubmit} className="flex items-start gap-2">
      <input type="hidden" name="postId" value={postId} />
      {parentCommentId && <input type="hidden" name="parentCommentId" value={parentCommentId} />}
      <textarea
        name="content"
        rows={parentCommentId ? 1 : 2}
        required
        maxLength={5000}
        autoFocus={autoFocus}
        placeholder={placeholder}
        className="w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {pending ? "..." : "ส่ง"}
      </button>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </form>
  );
}

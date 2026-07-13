"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { RichContent } from "@/components/ui/RichContent";
import { ChatIcon, PinIcon } from "@/components/ui/icons";
import { LikeButton } from "@/components/post/LikeButton";
import { deletePost, updatePost } from "@/app/actions/post";
import { timeAgo } from "@/lib/utils";
import type { PostWithMeta } from "@/lib/data/posts";

type PostCardProps = {
  item: PostWithMeta;
  viewerProfileId: string | null;
  viewerCanModerate?: boolean;
  showWorkspace?: boolean;
};

export function PostCard({
  item,
  viewerProfileId,
  viewerCanModerate = false,
  showWorkspace = false,
}: PostCardProps) {
  const router = useRouter();
  const { post, author, workspace } = item;
  const isAuthor = viewerProfileId === author.id;
  const canDelete = isAuthor || viewerCanModerate;

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const wasEdited = post.updatedAt.getTime() - post.createdAt.getTime() > 1000;

  function handleDelete() {
    if (!window.confirm("ยืนยันลบโพสนี้?")) return;
    startTransition(async () => {
      const result = await deletePost(post.id);
      if (!result.success) setError(result.error);
      else router.refresh();
    });
  }

  function handleEditSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await updatePost(null, formData);
      if (!result.success) setError(result.error);
      else {
        setEditing(false);
        router.refresh();
      }
    });
  }

  return (
    <article className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-3">
          <Link href={`/u/${author.username}`}>
            <Avatar name={author.displayName} src={author.avatarUrl} size="sm" />
          </Link>
          <div className="text-sm">
            <Link href={`/u/${author.username}`} className="font-semibold hover:underline">
              {author.displayName}
            </Link>
            <div className="flex flex-wrap items-center gap-1 text-xs text-zinc-400">
              {showWorkspace && (
                <>
                  <Link href={`/w/${workspace.slug}`} className="text-indigo-500 hover:underline">
                    {workspace.name}
                  </Link>
                  <span>·</span>
                </>
              )}
              <span suppressHydrationWarning>{timeAgo(post.createdAt)}</span>
              {wasEdited && <span>· แก้ไขแล้ว</span>}
              {post.isPinned && (
                <span className="flex items-center gap-0.5">
                  · <PinIcon className="h-3 w-3" /> ปักหมุด
                </span>
              )}
            </div>
          </div>
        </div>

        {(isAuthor || canDelete) && !editing && (
          <div className="flex gap-2 text-xs text-zinc-400">
            {isAuthor && (
              <button onClick={() => setEditing(true)} className="hover:text-indigo-600">
                แก้ไข
              </button>
            )}
            {canDelete && (
              <button onClick={handleDelete} disabled={pending} className="hover:text-red-500">
                ลบ
              </button>
            )}
          </div>
        )}
      </div>

      {editing ? (
        <form action={handleEditSubmit} className="mt-3">
          <input type="hidden" name="postId" value={post.id} />
          <textarea
            name="content"
            rows={3}
            required
            maxLength={10000}
            defaultValue={post.content}
            className="w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-800"
          />
          <div className="mt-2 flex gap-2">
            <button
              type="submit"
              disabled={pending}
              className="rounded-full bg-indigo-600 px-4 py-1 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              บันทึก
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-full border border-zinc-300 px-4 py-1 text-xs dark:border-zinc-700"
            >
              ยกเลิก
            </button>
          </div>
        </form>
      ) : (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed">
          <RichContent text={post.content} />
        </p>
      )}

      {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

      <div className="mt-3 flex items-center gap-5 border-t border-zinc-100 pt-3 dark:border-zinc-800">
        <LikeButton
          postId={post.id}
          initialLiked={item.likedByMe}
          initialCount={item.likeCount}
          isLoggedIn={viewerProfileId !== null}
        />
        <Link
          href={`/p/${post.id}`}
          className="flex items-center gap-1.5 rounded-full px-2 py-1 text-sm text-zinc-500 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/40"
        >
          <ChatIcon className="h-[18px] w-[18px]" />
          <span>{item.commentCount > 0 ? item.commentCount : ""} คอมเมนต์</span>
        </Link>
      </div>
    </article>
  );
}

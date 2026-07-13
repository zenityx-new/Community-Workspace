"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Avatar } from "@/components/ui/Avatar";
import { RichContent } from "@/components/ui/RichContent";
import { ChatIcon, HeartIcon } from "@/components/ui/icons";
import { CommentForm } from "@/components/comment/CommentForm";
import { deleteComment, toggleCommentLike } from "@/app/actions/comment";
import { timeAgo } from "@/lib/utils";
import type { CommentWithMeta } from "@/lib/data/comments";

type CommentItemProps = {
  item: CommentWithMeta;
  replies?: CommentWithMeta[];
  postId: string;
  viewerProfileId: string | null;
  viewerCanModerate: boolean;
};

export function CommentItem({
  item,
  replies = [],
  postId,
  viewerProfileId,
  viewerCanModerate,
}: CommentItemProps) {
  const router = useRouter();
  const { comment, author } = item;
  const isReply = comment.parentCommentId !== null;
  const canDelete = viewerProfileId === author.id || viewerCanModerate;

  const [replying, setReplying] = useState(false);
  const [liked, setLiked] = useState(item.likedByMe);
  const [likeCount, setLikeCount] = useState(item.likeCount);
  const [, startTransition] = useTransition();

  function handleLike() {
    if (!viewerProfileId) {
      router.push("/login");
      return;
    }
    const prevLiked = liked;
    const prevCount = likeCount;
    setLiked(!prevLiked);
    setLikeCount(prevCount + (prevLiked ? -1 : 1));
    startTransition(async () => {
      const result = await toggleCommentLike(comment.id);
      if (!result.success) {
        setLiked(prevLiked);
        setLikeCount(prevCount);
      }
    });
  }

  function handleDelete() {
    if (!window.confirm("ยืนยันลบคอมเมนต์นี้?")) return;
    startTransition(async () => {
      await deleteComment(comment.id);
      router.refresh();
    });
  }

  return (
    <li className="flex items-start gap-3">
      <Link href={`/u/${author.username}`}>
        <Avatar name={author.displayName} src={author.avatarUrl} size="sm" />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="rounded-xl bg-zinc-50 px-3 py-2 dark:bg-zinc-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Link href={`/u/${author.username}`} className="font-semibold hover:underline">
                {author.displayName}
              </Link>
              <span className="text-zinc-400" suppressHydrationWarning>
                {timeAgo(comment.createdAt)}
              </span>
            </div>
            {canDelete && (
              <button
                onClick={handleDelete}
                className="text-xs text-zinc-400 hover:text-red-500"
              >
                ลบ
              </button>
            )}
          </div>
          <p className="mt-1 whitespace-pre-wrap text-sm">
            <RichContent text={comment.content} />
          </p>
        </div>

        <div className="mt-1 flex items-center gap-3 px-1 text-xs text-zinc-500">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 rounded-full px-1.5 py-0.5 transition hover:bg-red-50 dark:hover:bg-red-950/40 ${
              liked ? "font-medium text-red-500" : "hover:text-red-500"
            }`}
          >
            <HeartIcon className="h-3.5 w-3.5" filled={liked} />
            {likeCount > 0 ? likeCount : ""} ถูกใจ
          </button>
          {!isReply && (
            <button
              onClick={() => setReplying((v) => !v)}
              className="flex items-center gap-1 rounded-full px-1.5 py-0.5 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/40"
            >
              <ChatIcon className="h-3.5 w-3.5" />
              ตอบกลับ
            </button>
          )}
        </div>

        {replying && (
          <div className="mt-2">
            <CommentForm
              postId={postId}
              isLoggedIn={viewerProfileId !== null}
              parentCommentId={comment.id}
              placeholder={`ตอบกลับ ${author.displayName}...`}
              autoFocus
              onDone={() => {
                setReplying(false);
                router.refresh();
              }}
            />
          </div>
        )}

        {replies.length > 0 && (
          <ul className="mt-3 space-y-3 border-l-2 border-zinc-100 pl-4 dark:border-zinc-800">
            {replies.map((reply) => (
              <CommentItem
                key={reply.comment.id}
                item={reply}
                postId={postId}
                viewerProfileId={viewerProfileId}
                viewerCanModerate={viewerCanModerate}
              />
            ))}
          </ul>
        )}
      </div>
    </li>
  );
}

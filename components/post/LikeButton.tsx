"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { togglePostLike } from "@/app/actions/post";
import { HeartIcon } from "@/components/ui/icons";

type LikeButtonProps = {
  postId: string;
  initialLiked: boolean;
  initialCount: number;
  isLoggedIn: boolean;
};

export function LikeButton({ postId, initialLiked, initialCount, isLoggedIn }: LikeButtonProps) {
  const router = useRouter();
  const [liked, setLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);
  const [, startTransition] = useTransition();

  function handleClick() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    // optimistic update — ถ้า action ล้มเหลวค่อย revert
    const prevLiked = liked;
    const prevCount = count;
    setLiked(!prevLiked);
    setCount(prevCount + (prevLiked ? -1 : 1));
    startTransition(async () => {
      const result = await togglePostLike(postId);
      if (!result.success) {
        setLiked(prevLiked);
        setCount(prevCount);
      }
    });
  }

  return (
    <button
      onClick={handleClick}
      className={`flex items-center gap-1.5 rounded-full px-2 py-1 text-sm transition hover:bg-red-50 dark:hover:bg-red-950/40 ${
        liked ? "text-red-500" : "text-zinc-500 hover:text-red-500"
      }`}
    >
      <HeartIcon className="h-[18px] w-[18px]" filled={liked} />
      <span>{count > 0 ? count : ""} ถูกใจ</span>
    </button>
  );
}

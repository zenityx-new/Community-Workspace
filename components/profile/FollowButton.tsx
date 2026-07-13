"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toggleFollow } from "@/app/actions/follow";

type FollowButtonProps = {
  targetProfileId: string;
  initialFollowing: boolean;
  isLoggedIn: boolean;
  isSelf: boolean;
};

export function FollowButton({
  targetProfileId,
  initialFollowing,
  isLoggedIn,
  isSelf,
}: FollowButtonProps) {
  const router = useRouter();
  const [following, setFollowing] = useState(initialFollowing);
  const [pending, startTransition] = useTransition();

  if (isSelf) return null;

  function handleClick() {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    const prev = following;
    setFollowing(!prev);
    startTransition(async () => {
      const result = await toggleFollow(targetProfileId);
      if (!result.success) setFollowing(prev);
      else router.refresh();
    });
  }

  return (
    <button
      onClick={handleClick}
      disabled={pending}
      className={
        following
          ? "rounded-full border border-zinc-300 px-4 py-1.5 text-sm hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:hover:bg-zinc-800"
          : "rounded-full bg-indigo-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
      }
    >
      {following ? "กำลังติดตาม ✓" : "+ ติดตาม"}
    </button>
  );
}

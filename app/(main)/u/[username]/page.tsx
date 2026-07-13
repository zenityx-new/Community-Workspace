import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProfileByUsername, getProfileStats } from "@/lib/data/profiles";
import { listPostsByAuthor } from "@/lib/data/posts";
import { getCurrentProfile } from "@/lib/auth/session";
import { Avatar } from "@/components/ui/Avatar";
import { PostCard } from "@/components/post/PostCard";
import { FollowButton } from "@/components/profile/FollowButton";
import { SetupNotice } from "@/components/ui/SetupNotice";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  try {
    const profile = await getProfileByUsername(username);
    return { title: profile ? `${profile.displayName} (@${profile.username})` : "โปรไฟล์" };
  } catch {
    return { title: "โปรไฟล์" };
  }
}

export default async function ProfilePage({ params }: Props) {
  const { username } = await params;

  let profile;
  try {
    profile = await getProfileByUsername(username);
  } catch (error) {
    return <SetupNotice error={error} />;
  }
  if (!profile) notFound();

  const viewer = await getCurrentProfile();
  const [stats, posts] = await Promise.all([
    getProfileStats(profile.id, viewer?.id ?? null),
    listPostsByAuthor(profile.id, viewer?.id ?? null),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="rounded-xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <Avatar name={profile.displayName} src={profile.avatarUrl} size="lg" />
            <div>
              <h1 className="text-xl font-bold">{profile.displayName}</h1>
              <p className="text-sm text-zinc-500">@{profile.username}</p>
              {profile.bio && (
                <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{profile.bio}</p>
              )}
            </div>
          </div>
          <FollowButton
            targetProfileId={profile.id}
            initialFollowing={stats.isFollowedByMe}
            isLoggedIn={viewer !== null}
            isSelf={viewer?.id === profile.id}
          />
        </div>

        <div className="mt-4 flex gap-6 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
          <Link href={`/u/${profile.username}/followers`} className="hover:text-indigo-600">
            <span className="font-semibold">{stats.followerCount}</span>{" "}
            <span className="text-zinc-500">ผู้ติดตาม</span>
          </Link>
          <Link href={`/u/${profile.username}/following`} className="hover:text-indigo-600">
            <span className="font-semibold">{stats.followingCount}</span>{" "}
            <span className="text-zinc-500">กำลังติดตาม</span>
          </Link>
          <span>
            <span className="font-semibold">{posts.length}</span>{" "}
            <span className="text-zinc-500">โพส</span>
          </span>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="font-semibold">โพสทั้งหมด</h2>
        {posts.length === 0 ? (
          <p className="py-8 text-center text-sm text-zinc-400">ยังไม่มีโพส</p>
        ) : (
          posts.map((item) => (
            <PostCard key={item.post.id} item={item} viewerProfileId={viewer?.id ?? null} showWorkspace />
          ))
        )}
      </section>
    </div>
  );
}

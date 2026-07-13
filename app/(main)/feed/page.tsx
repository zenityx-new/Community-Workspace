import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth/session";
import { listFeedPosts } from "@/lib/data/posts";
import { listJoinedWorkspaces } from "@/lib/data/workspaces";
import { PostCard } from "@/components/post/PostCard";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { PlusIcon, UsersIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "ฟีด" };
export const dynamic = "force-dynamic";

export default async function FeedPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  let posts, joined;
  try {
    [posts, joined] = await Promise.all([
      listFeedPosts(profile.id),
      listJoinedWorkspaces(profile.id),
    ]);
  } catch (error) {
    return <SetupNotice error={error} />;
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <aside className="lg:sticky lg:top-20 lg:self-start">
        <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            <UsersIcon className="h-4 w-4 text-zinc-400" /> Work Space ของฉัน
          </h2>
          {joined.length === 0 ? (
            <p className="mt-3 text-sm text-zinc-400">ยังไม่ได้เข้าร่วม Work Space ไหนเลย</p>
          ) : (
            <ul className="mt-2 space-y-0.5">
              {joined.map((ws) => (
                <li key={ws.id}>
                  <Link
                    href={`/w/${ws.slug}`}
                    className="block truncate rounded-lg px-3 py-2 text-sm transition hover:bg-zinc-100 hover:text-indigo-600 dark:hover:bg-zinc-800"
                  >
                    {ws.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/w/new"
            className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 px-3 py-2 text-sm text-zinc-500 transition hover:border-indigo-400 hover:text-indigo-600 dark:border-zinc-700"
          >
            <PlusIcon className="h-4 w-4" /> สร้าง Work Space
          </Link>
        </section>
      </aside>

      <div className="mx-auto w-full max-w-3xl space-y-4">
        <h1 className="text-2xl font-bold tracking-tight">ฟีดของคุณ</h1>
        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
            <p className="text-zinc-500">
              ยังไม่มีโพสในฟีด —{" "}
              <Link href="/explore" className="text-indigo-600 hover:underline dark:text-indigo-400">
                เข้าร่วม Work Space
              </Link>{" "}
              หรือติดตามเพื่อนเพื่อเริ่มเห็นโพส
            </p>
          </div>
        ) : (
          posts.map((item) => (
            <PostCard key={item.post.id} item={item} viewerProfileId={profile.id} showWorkspace />
          ))
        )}
      </div>
    </div>
  );
}

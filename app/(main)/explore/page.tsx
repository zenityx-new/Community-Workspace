import Link from "next/link";
import type { Metadata } from "next";
import { listExploreWorkspaces } from "@/lib/data/workspaces";
import { listPopularPosts } from "@/lib/data/posts";
import { getCurrentProfile } from "@/lib/auth/session";
import { WorkspaceCard } from "@/components/workspace/WorkspaceCard";
import { PostCard } from "@/components/post/PostCard";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { FireIcon, PlusIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "สำรวจ Work Space" };
export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const profile = await getCurrentProfile();
  let workspaces, popularPosts;
  try {
    [workspaces, popularPosts] = await Promise.all([
      listExploreWorkspaces(),
      listPopularPosts(profile?.id ?? null),
    ]);
  } catch (error) {
    return <SetupNotice error={error} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">สำรวจ Work Space</h1>
          <p className="mt-1 text-sm text-zinc-500">ค้นหาพื้นที่พูดคุยในหัวข้อที่คุณสนใจ</p>
        </div>
        <Link
          href={profile ? "/w/new" : "/login"}
          className="flex shrink-0 items-center gap-1.5 rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
        >
          <PlusIcon className="h-4 w-4" /> สร้าง Work Space
        </Link>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Work Space แนะนำ</h2>
        {workspaces.length === 0 ? (
          <div className="rounded-xl border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
            <p className="text-zinc-500">ยังไม่มี Work Space เลย — สร้างอันแรกได้เลย!</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {workspaces.map((ws) => (
              <WorkspaceCard key={ws.id} workspace={ws} />
            ))}
          </div>
        )}
      </section>

      {popularPosts.length > 0 && (
        <section>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <FireIcon className="h-5 w-5 text-orange-500" /> โพสยอดนิยม
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {popularPosts.map((item) => (
              <PostCard
                key={item.post.id}
                item={item}
                viewerProfileId={profile?.id ?? null}
                showWorkspace
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

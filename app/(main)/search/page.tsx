import Link from "next/link";
import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth/session";
import { searchWorkspaces } from "@/lib/data/workspaces";
import { searchProfiles } from "@/lib/data/profiles";
import { searchPosts } from "@/lib/data/posts";
import { WorkspaceCard } from "@/components/workspace/WorkspaceCard";
import { PostCard } from "@/components/post/PostCard";
import { Avatar } from "@/components/ui/Avatar";
import { SetupNotice } from "@/components/ui/SetupNotice";

export const metadata: Metadata = { title: "ค้นหา" };
export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = (q ?? "").trim();
  const viewer = await getCurrentProfile();

  let workspaces, users, posts;
  if (query.length >= 2) {
    try {
      [workspaces, users, posts] = await Promise.all([
        searchWorkspaces(query),
        searchProfiles(query),
        searchPosts(query, viewer?.id ?? null),
      ]);
    } catch (error) {
      return <SetupNotice error={error} />;
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ค้นหา</h1>
        <form action="/search" className="mt-3">
          <input
            type="search"
            name="q"
            defaultValue={query}
            autoFocus
            placeholder="ค้นหา Work Space, ผู้ใช้ หรือโพส..."
            className="w-full rounded-full border border-zinc-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </form>
      </div>

      {query.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-400">พิมพ์คำค้นหาแล้วกด Enter</p>
      ) : query.length < 2 ? (
        <p className="py-8 text-center text-sm text-zinc-400">คำค้นหาต้องยาวอย่างน้อย 2 ตัวอักษร</p>
      ) : (
        <>
          <section>
            <h2 className="mb-3 font-semibold">Work Space ({workspaces!.length})</h2>
            {workspaces!.length === 0 ? (
              <p className="text-sm text-zinc-400">ไม่พบ Work Space ที่ตรงกับ &ldquo;{query}&rdquo;</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {workspaces!.map((ws) => (
                  <WorkspaceCard key={ws.id} workspace={ws} />
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-semibold">ผู้ใช้ ({users!.length})</h2>
            {users!.length === 0 ? (
              <p className="text-sm text-zinc-400">ไม่พบผู้ใช้ที่ตรงกับ &ldquo;{query}&rdquo;</p>
            ) : (
              <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white px-4 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
                {users!.map((u) => (
                  <li key={u.id}>
                    <Link href={`/u/${u.username}`} className="flex items-center gap-3 py-3">
                      <Avatar name={u.displayName} src={u.avatarUrl} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{u.displayName}</p>
                        <p className="truncate text-xs text-zinc-400">@{u.username}</p>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-semibold">โพส ({posts!.length})</h2>
            {posts!.length === 0 ? (
              <p className="text-sm text-zinc-400">ไม่พบโพสที่ตรงกับ &ldquo;{query}&rdquo;</p>
            ) : (
              <div className="space-y-3">
                {posts!.map((item) => (
                  <PostCard
                    key={item.post.id}
                    item={item}
                    viewerProfileId={viewer?.id ?? null}
                    showWorkspace
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

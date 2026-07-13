import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getWorkspaceBySlug } from "@/lib/data/workspaces";
import { listWorkspacePosts } from "@/lib/data/posts";
import { getCurrentProfile } from "@/lib/auth/session";
import { getMembershipAny } from "@/lib/auth/permissions";
import { PostCard } from "@/components/post/PostCard";
import { PostForm } from "@/components/post/PostForm";
import { JoinLeaveButton } from "@/components/workspace/JoinLeaveButton";
import { SetupNotice } from "@/components/ui/SetupNotice";
import {
  ClockIcon,
  CogIcon,
  DocumentIcon,
  GlobeIcon,
  LockIcon,
  UsersIcon,
} from "@/components/ui/icons";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const ws = await getWorkspaceBySlug(slug);
    return { title: ws?.name ?? "Work Space", description: ws?.description ?? undefined };
  } catch {
    return { title: "Work Space" };
  }
}

export default async function WorkspacePage({ params }: Props) {
  const { slug } = await params;

  let workspace;
  try {
    workspace = await getWorkspaceBySlug(slug);
  } catch (error) {
    return <SetupNotice error={error} />;
  }
  if (!workspace) notFound();

  const profile = await getCurrentProfile();
  const membership = profile ? await getMembershipAny(workspace.id, profile.id) : null;
  const isMember = membership?.status === "active";
  const isPending = membership?.status === "pending";
  const canManage =
    isMember && (membership?.role === "owner" || membership?.role === "moderator");

  // private workspace: เห็นเนื้อหาได้เฉพาะสมาชิก active
  const canView = workspace.visibility === "public" || isMember;

  const posts = canView ? await listWorkspacePosts(workspace.id, profile?.id ?? null) : [];

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{workspace.name}</h1>
              <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                {workspace.visibility === "public" ? (
                  <>
                    <GlobeIcon className="h-3.5 w-3.5" /> สาธารณะ
                  </>
                ) : (
                  <>
                    <LockIcon className="h-3.5 w-3.5" /> ส่วนตัว
                  </>
                )}
              </span>
            </div>
            {workspace.description && (
              <p className="mt-2 max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
                {workspace.description}
              </p>
            )}
            <div className="mt-3 flex items-center gap-4 text-sm text-zinc-500">
              <span className="flex items-center gap-1.5">
                <UsersIcon className="h-4 w-4" /> สมาชิก {workspace.memberCount} คน
              </span>
              <span>{workspace.postCount} โพส</span>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">
            <JoinLeaveButton
              workspaceId={workspace.id}
              visibility={workspace.visibility}
              membershipStatus={membership?.status ?? "none"}
              isOwner={membership?.role === "owner"}
              isLoggedIn={profile !== null}
            />
            {canManage && (
              <div className="flex gap-2">
                <Link
                  href={`/w/${workspace.slug}/members`}
                  className="flex items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <UsersIcon className="h-3.5 w-3.5" /> สมาชิก
                </Link>
                <Link
                  href={`/w/${workspace.slug}/settings`}
                  className="flex items-center gap-1.5 rounded-full border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-indigo-300 hover:text-indigo-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <CogIcon className="h-3.5 w-3.5" /> ตั้งค่า
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {isPending && (
        <p className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-400">
          <ClockIcon className="h-4 w-4 shrink-0" />
          ส่งคำขอเข้าร่วมแล้ว — รอเจ้าของหรือ moderator อนุมัติ
        </p>
      )}

      {!canView ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
          <LockIcon className="mx-auto h-10 w-10 text-zinc-300 dark:text-zinc-600" />
          <p className="mt-3 text-zinc-500">
            Work Space นี้เป็นแบบส่วนตัว — ต้องเป็นสมาชิกจึงจะเห็นโพสได้
            {!isPending && !profile && (
              <>
                {" "}
                <Link href="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
                  เข้าสู่ระบบ
                </Link>{" "}
                แล้วกดส่งคำขอเข้าร่วม
              </>
            )}
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            {isMember ? (
              <PostForm workspaceId={workspace.id} />
            ) : (
              <p className="rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900">
                {profile ? (
                  <>กด &ldquo;เข้าร่วม&rdquo; เพื่อเริ่มโพสใน Work Space นี้</>
                ) : (
                  <>
                    <Link
                      href="/login"
                      className="text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      เข้าสู่ระบบ
                    </Link>{" "}
                    แล้วเข้าร่วมเพื่อโพสและพูดคุย
                  </>
                )}
              </p>
            )}

            {posts.length === 0 ? (
              <p className="py-12 text-center text-sm text-zinc-400">ยังไม่มีโพสใน Work Space นี้</p>
            ) : (
              posts.map((item) => (
                <PostCard
                  key={item.post.id}
                  item={item}
                  viewerProfileId={profile?.id ?? null}
                  viewerCanModerate={canManage}
                />
              ))
            )}
          </div>

          <aside className="order-first space-y-4 lg:order-none">
            {workspace.rules && (
              <section className="rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <DocumentIcon className="h-4 w-4 text-zinc-400" /> กฎของ Work Space
                </h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {workspace.rules}
                </p>
              </section>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPostWithMeta } from "@/lib/data/posts";
import { listPostComments } from "@/lib/data/comments";
import { getWorkspaceById } from "@/lib/data/workspaces";
import { getCurrentProfile } from "@/lib/auth/session";
import { getMembership } from "@/lib/auth/permissions";
import { PostCard } from "@/components/post/PostCard";
import { CommentList } from "@/components/comment/CommentList";
import { CommentForm } from "@/components/comment/CommentForm";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { ArrowLeftIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "โพส" };
export const dynamic = "force-dynamic";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();

  const profile = await getCurrentProfile();

  let item;
  try {
    item = await getPostWithMeta(id, profile?.id ?? null);
  } catch (error) {
    return <SetupNotice error={error} />;
  }
  if (!item) notFound();

  const workspace = await getWorkspaceById(item.workspace.id);
  const membership = profile && workspace ? await getMembership(workspace.id, profile.id) : null;
  const canManage = membership?.role === "owner" || membership?.role === "moderator";

  // private workspace: คนนอกมองไม่เห็นโพส
  if (workspace?.visibility === "private" && !membership) notFound();

  const comments = await listPostComments(item.post.id, profile?.id ?? null);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href={`/w/${item.workspace.slug}`}
        className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-indigo-600"
      >
        <ArrowLeftIcon className="h-4 w-4" /> กลับไปที่ {item.workspace.name}
      </Link>

      <PostCard item={item} viewerProfileId={profile?.id ?? null} viewerCanModerate={canManage} />

      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-4 font-semibold">คอมเมนต์ ({comments.length})</h2>
        <div className="space-y-4">
          <CommentForm postId={item.post.id} isLoggedIn={profile !== null} />
          <CommentList
            items={comments}
            postId={item.post.id}
            viewerProfileId={profile?.id ?? null}
            viewerCanModerate={canManage}
          />
        </div>
      </section>
    </div>
  );
}

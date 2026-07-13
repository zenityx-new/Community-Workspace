import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getWorkspaceBySlug, listWorkspaceMembers } from "@/lib/data/workspaces";
import { getCurrentProfile } from "@/lib/auth/session";
import { getMembership } from "@/lib/auth/permissions";
import { Avatar } from "@/components/ui/Avatar";
import { MemberActions } from "@/components/workspace/MemberActions";
import { SetupNotice } from "@/components/ui/SetupNotice";
import { ArrowLeftIcon } from "@/components/ui/icons";
import type { MemberWithProfile } from "@/lib/data/workspaces";

export const metadata: Metadata = { title: "จัดการสมาชิก" };
export const dynamic = "force-dynamic";

const roleLabel: Record<string, string> = {
  owner: "เจ้าของ",
  moderator: "Moderator",
  member: "สมาชิก",
};

function MemberRow({
  member,
  viewerIsOwner,
}: {
  member: MemberWithProfile;
  viewerIsOwner: boolean;
}) {
  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <Link href={`/u/${member.profile.username}`} className="flex min-w-0 items-center gap-3">
        <Avatar name={member.profile.displayName} src={member.profile.avatarUrl} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium hover:underline">
            {member.profile.displayName}
          </p>
          <p className="truncate text-xs text-zinc-400">
            @{member.profile.username} · {roleLabel[member.role]}
          </p>
        </div>
      </Link>
      <MemberActions
        membershipId={member.membershipId}
        role={member.role}
        status={member.status}
        viewerIsOwner={viewerIsOwner}
      />
    </li>
  );
}

export default async function MembersPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  let workspace;
  try {
    workspace = await getWorkspaceBySlug(slug);
  } catch (error) {
    return <SetupNotice error={error} />;
  }
  if (!workspace) notFound();

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  const membership = await getMembership(workspace.id, profile.id);
  const canManage = membership?.role === "owner" || membership?.role === "moderator";
  if (!canManage) redirect(`/w/${slug}`);

  const viewerIsOwner = membership?.role === "owner";
  const [pendingMembers, activeMembers, bannedMembers] = await Promise.all([
    listWorkspaceMembers(workspace.id, "pending"),
    listWorkspaceMembers(workspace.id, "active"),
    listWorkspaceMembers(workspace.id, "banned"),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <Link
          href={`/w/${slug}`}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-indigo-600"
        >
          <ArrowLeftIcon className="h-4 w-4" /> กลับไปที่ {workspace.name}
        </Link>
        <h1 className="mt-2 text-2xl font-bold">จัดการสมาชิก</h1>
      </div>

      {pendingMembers.length > 0 && (
        <section className="rounded-xl border border-amber-300 bg-amber-50/50 p-4 dark:border-amber-800 dark:bg-amber-950/30">
          <h2 className="mb-2 font-semibold text-amber-800 dark:text-amber-300">
            คำขอเข้าร่วม ({pendingMembers.length})
          </h2>
          <ul className="divide-y divide-amber-200/60 dark:divide-amber-900">
            {pendingMembers.map((m) => (
              <MemberRow key={m.membershipId} member={m} viewerIsOwner={viewerIsOwner} />
            ))}
          </ul>
        </section>
      )}

      <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="mb-2 font-semibold">สมาชิก ({activeMembers.length})</h2>
        <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
          {activeMembers.map((m) => (
            <MemberRow key={m.membershipId} member={m} viewerIsOwner={viewerIsOwner} />
          ))}
        </ul>
      </section>

      {bannedMembers.length > 0 && (
        <section className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900">
          <h2 className="mb-2 font-semibold text-red-600 dark:text-red-400">
            ถูกแบน ({bannedMembers.length})
          </h2>
          <ul className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {bannedMembers.map((m) => (
              <MemberRow key={m.membershipId} member={m} viewerIsOwner={viewerIsOwner} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

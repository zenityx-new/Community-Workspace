import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getWorkspaceBySlug } from "@/lib/data/workspaces";
import { getCurrentProfile } from "@/lib/auth/session";
import { getMembership } from "@/lib/auth/permissions";
import { updateWorkspace } from "@/app/actions/workspace";
import { WorkspaceForm } from "@/components/workspace/WorkspaceForm";
import { DeleteWorkspaceButton } from "@/components/workspace/DeleteWorkspaceButton";
import { SetupNotice } from "@/components/ui/SetupNotice";

export const metadata: Metadata = { title: "ตั้งค่า Work Space" };
export const dynamic = "force-dynamic";

export default async function WorkspaceSettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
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

  const updateAction = updateWorkspace.bind(null, workspace.id);

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold">ตั้งค่า Work Space</h1>
        <p className="mt-1 text-sm text-zinc-500">{workspace.name}</p>
      </div>

      <WorkspaceForm action={updateAction} workspace={workspace} submitLabel="บันทึกการเปลี่ยนแปลง" />

      {membership?.role === "owner" && (
        <section className="border-t border-zinc-200 pt-6 dark:border-zinc-800">
          <h2 className="mb-3 font-semibold text-red-600 dark:text-red-400">โซนอันตราย</h2>
          <DeleteWorkspaceButton workspaceId={workspace.id} />
        </section>
      )}
    </div>
  );
}

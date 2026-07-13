import Link from "next/link";
import { LockIcon } from "@/components/ui/icons";
import type { WorkspaceWithStats } from "@/lib/data/workspaces";

export function WorkspaceCard({ workspace }: { workspace: WorkspaceWithStats }) {
  return (
    <Link
      href={`/w/${workspace.slug}`}
      className="block rounded-xl border border-zinc-200 bg-white p-4 transition hover:border-indigo-300 hover:shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:hover:border-indigo-700"
    >
      <h3 className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
        {workspace.name}
        {workspace.visibility === "private" && (
          <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-normal text-zinc-500 dark:bg-zinc-800">
            <LockIcon className="h-3 w-3" /> ส่วนตัว
          </span>
        )}
      </h3>
      {workspace.description && (
        <p className="mt-1 line-clamp-2 text-sm text-zinc-500 dark:text-zinc-400">
          {workspace.description}
        </p>
      )}
      <div className="mt-3 flex gap-4 text-xs text-zinc-400">
        <span>สมาชิก {workspace.memberCount} คน</span>
        <span>{workspace.postCount} โพส</span>
      </div>
    </Link>
  );
}

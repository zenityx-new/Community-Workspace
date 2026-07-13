import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";
import { ArrowLeftIcon } from "@/components/ui/icons";
import type { ProfileSummary } from "@/lib/data/profiles";

type ProfileListProps = {
  title: string;
  backHref: string;
  backLabel: string;
  items: ProfileSummary[];
  emptyText: string;
};

export function ProfileList({ title, backHref, backLabel, items, emptyText }: ProfileListProps) {
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div>
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm text-zinc-500 transition hover:text-indigo-600"
        >
          <ArrowLeftIcon className="h-4 w-4" /> กลับไปที่ {backLabel}
        </Link>
        <h1 className="mt-2 text-xl font-bold">{title}</h1>
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-zinc-400">{emptyText}</p>
      ) : (
        <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white px-4 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900">
          {items.map((p) => (
            <li key={p.id}>
              <Link href={`/u/${p.username}`} className="flex items-center gap-3 py-3">
                <Avatar name={p.displayName} src={p.avatarUrl} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.displayName}</p>
                  <p className="truncate text-xs text-zinc-400">@{p.username}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

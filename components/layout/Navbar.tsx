import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/session";
import { countUnreadNotifications } from "@/lib/data/notifications";
import { logout } from "@/app/(auth)/actions";
import { Avatar } from "@/components/ui/Avatar";
import {
  BellIcon,
  CompassIcon,
  HomeIcon,
  LogoutIcon,
  PlusIcon,
  SearchIcon,
} from "@/components/ui/icons";

export async function Navbar() {
  const profile = await getCurrentProfile();
  let unread = 0;
  if (profile) {
    try {
      unread = await countUnreadNotifications(profile.id);
    } catch {
      // นับไม่ได้ (เช่น DB ยังไม่พร้อม) — แสดง 0 ไปก่อน ไม่ให้ทั้งหน้าพัง
    }
  }

  const navLinkClass =
    "flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-indigo-400";

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <nav className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
          <Link
            href="/"
            className="mr-1 shrink-0 text-lg font-bold tracking-tight text-indigo-600 dark:text-indigo-400"
          >
            Community
          </Link>
          {profile && (
            <Link href="/feed" className={navLinkClass}>
              <HomeIcon className="h-5 w-5" />
              <span className="hidden md:inline">ฟีด</span>
            </Link>
          )}
          <Link href="/explore" className={navLinkClass}>
            <CompassIcon className="h-5 w-5" />
            <span className="hidden md:inline">สำรวจ</span>
          </Link>

          {/* จอใหญ่: ช่องค้นหา / จอเล็ก: ไอคอนลิงก์ไปหน้าค้นหา */}
          <form action="/search" className="relative hidden min-w-0 flex-1 max-w-xs lg:block">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              name="q"
              placeholder="ค้นหา Work Space, ผู้ใช้, โพส..."
              className="w-full rounded-full border border-zinc-200 bg-zinc-50 py-1.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white dark:border-zinc-700 dark:bg-zinc-900 dark:focus:bg-zinc-900"
            />
          </form>
          <Link href="/search" className={`${navLinkClass} lg:hidden`} title="ค้นหา">
            <SearchIcon className="h-5 w-5" />
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {profile ? (
            <>
              <Link
                href="/notifications"
                title="การแจ้งเตือน"
                className="relative rounded-full p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                <BellIcon className="h-5 w-5" />
                {unread > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
              <Link
                href="/w/new"
                className="flex items-center gap-1.5 rounded-full bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700"
                title="สร้าง Work Space"
              >
                <PlusIcon className="h-4 w-4" />
                <span className="hidden sm:inline">สร้าง Work Space</span>
              </Link>
              <Link href={`/u/${profile.username}`} title={profile.displayName} className="ml-0.5">
                <Avatar name={profile.displayName} src={profile.avatarUrl} size="sm" />
              </Link>
              <form action={logout}>
                <button
                  type="submit"
                  title="ออกจากระบบ"
                  className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-red-500 dark:hover:bg-zinc-800"
                >
                  <LogoutIcon className="h-5 w-5" />
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-3 py-1.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-indigo-600 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                เข้าสู่ระบบ
              </Link>
              <Link
                href="/register"
                className="rounded-full bg-indigo-600 px-3.5 py-1.5 text-sm font-medium text-white transition hover:bg-indigo-700"
              >
                สมัครสมาชิก
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}

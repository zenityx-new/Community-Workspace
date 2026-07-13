import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProfileByUsername, listFollowers } from "@/lib/data/profiles";
import { ProfileList } from "@/components/profile/ProfileList";
import { SetupNotice } from "@/components/ui/SetupNotice";

export const metadata: Metadata = { title: "ผู้ติดตาม" };
export const dynamic = "force-dynamic";

export default async function FollowersPage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;

  let profile;
  try {
    profile = await getProfileByUsername(username);
  } catch (error) {
    return <SetupNotice error={error} />;
  }
  if (!profile) notFound();

  const followers = await listFollowers(profile.id);

  return (
    <ProfileList
      title={`ผู้ติดตามของ ${profile.displayName}`}
      backHref={`/u/${profile.username}`}
      backLabel={`@${profile.username}`}
      items={followers}
      emptyText="ยังไม่มีผู้ติดตาม"
    />
  );
}

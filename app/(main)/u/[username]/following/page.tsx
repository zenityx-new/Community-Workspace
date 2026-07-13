import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProfileByUsername, listFollowing } from "@/lib/data/profiles";
import { ProfileList } from "@/components/profile/ProfileList";
import { SetupNotice } from "@/components/ui/SetupNotice";

export const metadata: Metadata = { title: "กำลังติดตาม" };
export const dynamic = "force-dynamic";

export default async function FollowingPage({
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

  const following = await listFollowing(profile.id);

  return (
    <ProfileList
      title={`${profile.displayName} กำลังติดตาม`}
      backHref={`/u/${profile.username}`}
      backLabel={`@${profile.username}`}
      items={following}
      emptyText="ยังไม่ได้ติดตามใคร"
    />
  );
}

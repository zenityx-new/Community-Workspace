import { db } from "@/db";
import { profiles, follows } from "@/db/schema";
import { desc, eq, ilike, inArray, or } from "drizzle-orm";
import { sql } from "drizzle-orm";
import type { Profile } from "@/db/schema";

/** escape % และ _ สำหรับใช้ใน LIKE pattern */
export function escapeLike(q: string): string {
  return q.replace(/[\\%_]/g, (m) => `\\${m}`);
}

export async function getProfileByAuthUserId(authUserId: string): Promise<Profile | null> {
  const rows = await db.select().from(profiles).where(eq(profiles.authUserId, authUserId)).limit(1);
  return rows[0] ?? null;
}

export async function getProfileByUsername(username: string): Promise<Profile | null> {
  const rows = await db.select().from(profiles).where(eq(profiles.username, username)).limit(1);
  return rows[0] ?? null;
}

/** ดึงหลาย profile จาก username ทีเดียว (ใช้กับ mention) */
export async function getProfilesByUsernames(usernames: string[]): Promise<Profile[]> {
  if (usernames.length === 0) return [];
  return db.select().from(profiles).where(inArray(profiles.username, usernames));
}

/** ค้นหาผู้ใช้จาก username หรือชื่อที่แสดง */
export async function searchProfiles(query: string): Promise<Profile[]> {
  const pattern = `%${escapeLike(query)}%`;
  return db
    .select()
    .from(profiles)
    .where(or(ilike(profiles.username, pattern), ilike(profiles.displayName, pattern)))
    .limit(10);
}

export type ProfileStats = {
  followerCount: number;
  followingCount: number;
  isFollowedByMe: boolean;
};

export async function getProfileStats(
  profileId: string,
  viewerProfileId: string | null
): Promise<ProfileStats> {
  const rows = await db
    .select({
      followerCount: sql<number>`(select count(*) from follows f where f.following_id = ${profileId})`.mapWith(Number),
      followingCount: sql<number>`(select count(*) from follows f where f.follower_id = ${profileId})`.mapWith(Number),
      isFollowedByMe: viewerProfileId
        ? sql<boolean>`exists(select 1 from follows f where f.following_id = ${profileId} and f.follower_id = ${viewerProfileId})`
        : sql<boolean>`false`,
    })
    .from(sql`(select 1) as one`);
  return rows[0];
}

export type ProfileSummary = {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  bio: string | null;
};

const summaryColumns = {
  id: profiles.id,
  username: profiles.username,
  displayName: profiles.displayName,
  avatarUrl: profiles.avatarUrl,
  bio: profiles.bio,
};

/** รายชื่อคนที่ follow ผู้ใช้นี้ */
export async function listFollowers(profileId: string): Promise<ProfileSummary[]> {
  return db
    .select(summaryColumns)
    .from(follows)
    .innerJoin(profiles, eq(follows.followerId, profiles.id))
    .where(eq(follows.followingId, profileId))
    .orderBy(desc(follows.createdAt))
    .limit(100);
}

/** รายชื่อคนที่ผู้ใช้นี้ follow อยู่ */
export async function listFollowing(profileId: string): Promise<ProfileSummary[]> {
  return db
    .select(summaryColumns)
    .from(follows)
    .innerJoin(profiles, eq(follows.followingId, profiles.id))
    .where(eq(follows.followerId, profileId))
    .orderBy(desc(follows.createdAt))
    .limit(100);
}

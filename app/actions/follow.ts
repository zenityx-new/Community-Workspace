"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { follows, profiles } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentProfile } from "@/lib/auth/session";
import { notify } from "@/lib/notifications";
import type { ActionResult } from "@/lib/types";

export async function toggleFollow(
  targetProfileId: string
): Promise<ActionResult<{ following: boolean }>> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };
  if (profile.id === targetProfileId) {
    return { success: false, error: "ไม่สามารถ follow ตัวเองได้" };
  }

  const targetRows = await db
    .select({ username: profiles.username })
    .from(profiles)
    .where(eq(profiles.id, targetProfileId))
    .limit(1);
  if (!targetRows[0]) return { success: false, error: "ไม่พบผู้ใช้" };

  const existing = await db
    .select()
    .from(follows)
    .where(and(eq(follows.followerId, profile.id), eq(follows.followingId, targetProfileId)))
    .limit(1);

  let following: boolean;
  if (existing[0]) {
    await db.delete(follows).where(eq(follows.id, existing[0].id));
    following = false;
  } else {
    await db.insert(follows).values({ followerId: profile.id, followingId: targetProfileId });
    following = true;
    await notify({ recipientId: targetProfileId, actorId: profile.id, type: "follow" });
  }

  revalidatePath(`/u/${targetRows[0].username}`);
  revalidatePath("/feed");
  return { success: true, data: { following } };
}

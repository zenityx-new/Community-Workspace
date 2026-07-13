"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { notifications } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentProfile } from "@/lib/auth/session";
import type { ActionResult } from "@/lib/types";

export async function markNotificationRead(notificationId: string): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(
      and(eq(notifications.id, notificationId), eq(notifications.recipientId, profile.id))
    );

  revalidatePath("/notifications");
  return { success: true };
}

export async function markAllNotificationsRead(): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  await db
    .update(notifications)
    .set({ isRead: true })
    .where(and(eq(notifications.recipientId, profile.id), eq(notifications.isRead, false)));

  revalidatePath("/notifications");
  return { success: true };
}

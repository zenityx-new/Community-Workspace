import { db } from "@/db";
import { notifications } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import type { NotificationType } from "@/db/schema";

type NotifyInput = {
  recipientId: string;
  actorId: string;
  type: NotificationType;
  targetType?: "post" | "comment" | "workspace";
  targetId?: string;
};

// type ที่เกิดจาก toggle/ส่งซ้ำได้ — กันแจ้งเตือนเด้งซ้ำจาก actor เดิมบน target เดิม
const DEDUP_TYPES = new Set<NotificationType>([
  "like_post",
  "like_comment",
  "follow",
  "join_request",
  "join_approved",
]);

/**
 * สร้างแจ้งเตือน — ไม่แจ้งเตือนตัวเอง และไม่ throw (แจ้งเตือนพังต้องไม่ทำให้ action หลักล้ม)
 */
export async function notify(input: NotifyInput): Promise<void> {
  if (input.recipientId === input.actorId) return;
  try {
    if (DEDUP_TYPES.has(input.type)) {
      const dup = await db
        .select({ id: notifications.id })
        .from(notifications)
        .where(
          and(
            eq(notifications.recipientId, input.recipientId),
            eq(notifications.actorId, input.actorId),
            eq(notifications.type, input.type),
            input.targetId ? eq(notifications.targetId, input.targetId) : undefined
          )
        )
        .limit(1);
      if (dup[0]) return;
    }
    await db.insert(notifications).values({
      recipientId: input.recipientId,
      actorId: input.actorId,
      type: input.type,
      targetType: input.targetType ?? null,
      targetId: input.targetId ?? null,
    });
  } catch (error) {
    console.error("notify failed:", error);
  }
}

/** แจ้งเตือนหลายคนพร้อมกัน (เช่น mention หลาย user) */
export async function notifyMany(
  recipientIds: string[],
  base: Omit<NotifyInput, "recipientId">
): Promise<void> {
  const unique = [...new Set(recipientIds)];
  await Promise.all(unique.map((recipientId) => notify({ ...base, recipientId })));
}

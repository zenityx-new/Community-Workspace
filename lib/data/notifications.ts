import { db } from "@/db";
import { notifications, profiles, comments, workspaces } from "@/db/schema";
import { desc, eq, inArray, sql } from "drizzle-orm";
import type { Notification } from "@/db/schema";

export type NotificationWithMeta = {
  notification: Notification;
  actor: { id: string; username: string; displayName: string; avatarUrl: string | null };
  /** ลิงก์ปลายทางที่ resolve แล้ว เช่น /p/xxx, /u/xxx, /w/xxx/members */
  link: string;
};

/**
 * แจ้งเตือนของผู้ใช้ (ใหม่→เก่า) พร้อม resolve ลิงก์ปลายทางตาม targetType:
 * post → /p/{id}, comment → /p/{postId}, workspace → /w/{slug}, follow → /u/{actor}
 */
export async function listNotifications(recipientId: string): Promise<NotificationWithMeta[]> {
  const rows = await db
    .select({
      notification: notifications,
      actor: {
        id: profiles.id,
        username: profiles.username,
        displayName: profiles.displayName,
        avatarUrl: profiles.avatarUrl,
      },
    })
    .from(notifications)
    .innerJoin(profiles, eq(notifications.actorId, profiles.id))
    .where(eq(notifications.recipientId, recipientId))
    .orderBy(desc(notifications.createdAt))
    .limit(50);

  // resolve ลิงก์เป็น batch: comment → postId, workspace → slug
  const commentIds = rows
    .filter((r) => r.notification.targetType === "comment" && r.notification.targetId)
    .map((r) => r.notification.targetId!);
  const workspaceIds = rows
    .filter((r) => r.notification.targetType === "workspace" && r.notification.targetId)
    .map((r) => r.notification.targetId!);

  const commentPostMap = new Map<string, string>();
  if (commentIds.length > 0) {
    const commentRows = await db
      .select({ id: comments.id, postId: comments.postId })
      .from(comments)
      .where(inArray(comments.id, commentIds));
    for (const c of commentRows) commentPostMap.set(c.id, c.postId);
  }

  const workspaceSlugMap = new Map<string, string>();
  if (workspaceIds.length > 0) {
    const wsRows = await db
      .select({ id: workspaces.id, slug: workspaces.slug })
      .from(workspaces)
      .where(inArray(workspaces.id, workspaceIds));
    for (const w of wsRows) workspaceSlugMap.set(w.id, w.slug);
  }

  return rows.map((r) => {
    const n = r.notification;
    let link = "/notifications";
    if (n.type === "follow") {
      link = `/u/${r.actor.username}`;
    } else if (n.targetType === "post" && n.targetId) {
      link = `/p/${n.targetId}`;
    } else if (n.targetType === "comment" && n.targetId) {
      const postId = commentPostMap.get(n.targetId);
      link = postId ? `/p/${postId}` : "/notifications";
    } else if (n.targetType === "workspace" && n.targetId) {
      const slug = workspaceSlugMap.get(n.targetId);
      link = slug ? (n.type === "join_request" ? `/w/${slug}/members` : `/w/${slug}`) : "/notifications";
    }
    return { notification: n, actor: r.actor, link };
  });
}

export async function countUnreadNotifications(recipientId: string): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)`.mapWith(Number) })
    .from(notifications)
    .where(sql`${notifications.recipientId} = ${recipientId} and ${notifications.isRead} = false`);
  return rows[0]?.count ?? 0;
}

import { db } from "@/db";
import { workspaceMembers } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import type { Workspace, WorkspaceMember, Post, Comment } from "@/db/schema";

/** ดึงข้อมูลสมาชิกภาพทุกสถานะ (active/pending/banned) — ใช้ตัดสิน UI ปุ่ม join */
export async function getMembershipAny(
  workspaceId: string,
  profileId: string
): Promise<WorkspaceMember | null> {
  const rows = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.profileId, profileId)
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

/** ดึงข้อมูลสมาชิกภาพ (active เท่านั้น) ของ profile ใน workspace */
export async function getMembership(
  workspaceId: string,
  profileId: string
): Promise<WorkspaceMember | null> {
  const rows = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.profileId, profileId),
        eq(workspaceMembers.status, "active")
      )
    )
    .limit(1);
  return rows[0] ?? null;
}

export async function isActiveMember(workspaceId: string, profileId: string) {
  return (await getMembership(workspaceId, profileId)) !== null;
}

/** สร้างโพสได้เฉพาะสมาชิก active ของ workspace */
export async function canPostInWorkspace(workspaceId: string, profileId: string) {
  return isActiveMember(workspaceId, profileId);
}

/**
 * Like/Comment: ต้อง login เสมอ — ถ้า workspace เป็น public แค่ login ก็พอ
 * ถ้า private ต้องเป็นสมาชิก active (ตามตารางสิทธิ์ใน CLAUDE.md)
 */
export async function canInteractInWorkspace(workspace: Workspace, profileId: string) {
  if (workspace.visibility === "public") return true;
  return isActiveMember(workspace.id, profileId);
}

/** moderator/owner จัดการเนื้อหาและแก้ไขข้อมูล workspace ได้ */
export async function canManageWorkspace(workspaceId: string, profileId: string) {
  const m = await getMembership(workspaceId, profileId);
  return m !== null && (m.role === "owner" || m.role === "moderator");
}

/** ลบ workspace ได้เฉพาะ owner */
export async function isWorkspaceOwner(workspaceId: string, profileId: string) {
  const m = await getMembership(workspaceId, profileId);
  return m !== null && m.role === "owner";
}

/** เจ้าของโพส หรือ moderator/owner ของ workspace ลบโพสได้ */
export async function canDeletePost(post: Post, profileId: string) {
  if (post.authorId === profileId) return true;
  return canManageWorkspace(post.workspaceId, profileId);
}

/** แก้ไขโพสได้เฉพาะเจ้าของโพส */
export function canEditPost(post: Post, profileId: string) {
  return post.authorId === profileId;
}

/** เจ้าของคอมเมนต์ หรือ moderator/owner ของ workspace ลบคอมเมนต์ได้ */
export async function canDeleteComment(
  comment: Comment,
  workspaceId: string,
  profileId: string
) {
  if (comment.authorId === profileId) return true;
  return canManageWorkspace(workspaceId, profileId);
}

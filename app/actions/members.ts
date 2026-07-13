"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { workspaceMembers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentProfile } from "@/lib/auth/session";
import { canManageWorkspace, isWorkspaceOwner } from "@/lib/auth/permissions";
import { getWorkspaceById } from "@/lib/data/workspaces";
import { notify } from "@/lib/notifications";
import type { ActionResult } from "@/lib/types";
import type { Profile, WorkspaceMember } from "@/db/schema";

/**
 * โหลด membership เป้าหมาย + เช็คสิทธิ์ actor ตามกติกา:
 * - actor ต้องเป็น owner/moderator ของ workspace
 * - ห้ามแตะ owner
 * - moderator แตะ moderator ด้วยกันไม่ได้ (owner เท่านั้น)
 */
async function authorizeMemberAction(
  membershipId: string
): Promise<
  | { ok: true; actor: Profile; target: WorkspaceMember; slug: string; actorIsOwner: boolean }
  | { ok: false; error: string }
> {
  const actor = await getCurrentProfile();
  if (!actor) return { ok: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const rows = await db
    .select()
    .from(workspaceMembers)
    .where(eq(workspaceMembers.id, membershipId))
    .limit(1);
  const target = rows[0];
  if (!target) return { ok: false, error: "ไม่พบสมาชิกรายนี้" };

  if (!(await canManageWorkspace(target.workspaceId, actor.id))) {
    return { ok: false, error: "คุณไม่มีสิทธิ์จัดการสมาชิกใน Work Space นี้" };
  }
  if (target.role === "owner") {
    return { ok: false, error: "ไม่สามารถจัดการเจ้าของ Work Space ได้" };
  }

  const actorIsOwner = await isWorkspaceOwner(target.workspaceId, actor.id);
  if (target.role === "moderator" && !actorIsOwner) {
    return { ok: false, error: "เฉพาะเจ้าของเท่านั้นที่จัดการ moderator ได้" };
  }

  const ws = await getWorkspaceById(target.workspaceId);
  return { ok: true, actor, target, slug: ws?.slug ?? "", actorIsOwner };
}

function revalidateMembers(slug: string) {
  revalidatePath(`/w/${slug}/members`);
  revalidatePath(`/w/${slug}`);
}

/** อนุมัติคำขอเข้าร่วม (pending → active) */
export async function approveJoinRequest(membershipId: string): Promise<ActionResult> {
  const auth = await authorizeMemberAction(membershipId);
  if (!auth.ok) return { success: false, error: auth.error };
  if (auth.target.status !== "pending") {
    return { success: false, error: "รายการนี้ไม่ได้อยู่ในสถานะรออนุมัติ" };
  }

  await db
    .update(workspaceMembers)
    .set({ status: "active" })
    .where(eq(workspaceMembers.id, membershipId));

  await notify({
    recipientId: auth.target.profileId,
    actorId: auth.actor.id,
    type: "join_approved",
    targetType: "workspace",
    targetId: auth.target.workspaceId,
  });

  revalidateMembers(auth.slug);
  return { success: true };
}

/** ปฏิเสธคำขอเข้าร่วม (ลบแถว pending ทิ้ง — ผู้ขอส่งใหม่ได้) */
export async function rejectJoinRequest(membershipId: string): Promise<ActionResult> {
  const auth = await authorizeMemberAction(membershipId);
  if (!auth.ok) return { success: false, error: auth.error };
  if (auth.target.status !== "pending") {
    return { success: false, error: "รายการนี้ไม่ได้อยู่ในสถานะรออนุมัติ" };
  }

  await db.delete(workspaceMembers).where(eq(workspaceMembers.id, membershipId));
  revalidateMembers(auth.slug);
  return { success: true };
}

/** เปลี่ยนบทบาท member ↔ moderator (เฉพาะ owner) */
export async function setMemberRole(
  membershipId: string,
  role: "member" | "moderator"
): Promise<ActionResult> {
  const auth = await authorizeMemberAction(membershipId);
  if (!auth.ok) return { success: false, error: auth.error };
  if (!auth.actorIsOwner) {
    return { success: false, error: "เฉพาะเจ้าของเท่านั้นที่เปลี่ยนบทบาทสมาชิกได้" };
  }
  if (auth.target.status !== "active") {
    return { success: false, error: "เปลี่ยนบทบาทได้เฉพาะสมาชิกที่ active" };
  }

  await db.update(workspaceMembers).set({ role }).where(eq(workspaceMembers.id, membershipId));
  revalidateMembers(auth.slug);
  return { success: true };
}

/** ลบสมาชิกออกจาก Work Space (เข้าร่วมใหม่ได้) */
export async function removeMember(membershipId: string): Promise<ActionResult> {
  const auth = await authorizeMemberAction(membershipId);
  if (!auth.ok) return { success: false, error: auth.error };

  await db.delete(workspaceMembers).where(eq(workspaceMembers.id, membershipId));
  revalidateMembers(auth.slug);
  return { success: true };
}

/** แบนสมาชิก (เข้าร่วมใหม่ไม่ได้จนกว่าจะปลดแบน) */
export async function banMember(membershipId: string): Promise<ActionResult> {
  const auth = await authorizeMemberAction(membershipId);
  if (!auth.ok) return { success: false, error: auth.error };

  await db
    .update(workspaceMembers)
    .set({ status: "banned", role: "member" })
    .where(eq(workspaceMembers.id, membershipId));
  revalidateMembers(auth.slug);
  return { success: true };
}

/** ปลดแบน (ลบแถวทิ้ง — ให้กลับมาขอเข้าร่วมใหม่ได้) */
export async function unbanMember(membershipId: string): Promise<ActionResult> {
  const auth = await authorizeMemberAction(membershipId);
  if (!auth.ok) return { success: false, error: auth.error };
  if (auth.target.status !== "banned") {
    return { success: false, error: "สมาชิกรายนี้ไม่ได้ถูกแบน" };
  }

  await db.delete(workspaceMembers).where(eq(workspaceMembers.id, membershipId));
  revalidateMembers(auth.slug);
  return { success: true };
}

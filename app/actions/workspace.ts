"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { workspaces, workspaceMembers } from "@/db/schema";
import { and, eq, ne } from "drizzle-orm";
import { getCurrentProfile } from "@/lib/auth/session";
import { canManageWorkspace, isWorkspaceOwner } from "@/lib/auth/permissions";
import { createWorkspaceSchema, updateWorkspaceSchema } from "@/lib/validations/workspace";
import { getWorkspaceById } from "@/lib/data/workspaces";
import { generateSlug } from "@/lib/utils";
import { notifyMany } from "@/lib/notifications";
import type { ActionResult } from "@/lib/types";

export async function createWorkspace(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const parsed = createWorkspaceSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    rules: formData.get("rules") || undefined,
    visibility: formData.get("visibility") ?? "public",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const slug = generateSlug(parsed.data.name);

  await db.transaction(async (tx) => {
    const [ws] = await tx
      .insert(workspaces)
      .values({
        ownerId: profile.id,
        name: parsed.data.name,
        slug,
        description: parsed.data.description ?? null,
        rules: parsed.data.rules ?? null,
        visibility: parsed.data.visibility,
      })
      .returning();
    await tx.insert(workspaceMembers).values({
      workspaceId: ws.id,
      profileId: profile.id,
      role: "owner",
      status: "active",
    });
  });

  revalidatePath("/explore");
  redirect(`/w/${slug}`);
}

export async function updateWorkspace(
  workspaceId: string,
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  if (!(await canManageWorkspace(workspaceId, profile.id))) {
    return { success: false, error: "คุณไม่มีสิทธิ์แก้ไข Work Space นี้" };
  }

  const parsed = updateWorkspaceSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
    rules: formData.get("rules") || undefined,
    visibility: formData.get("visibility") ?? "public",
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const [updated] = await db
    .update(workspaces)
    .set({
      name: parsed.data.name,
      description: parsed.data.description ?? null,
      rules: parsed.data.rules ?? null,
      visibility: parsed.data.visibility,
    })
    .where(eq(workspaces.id, workspaceId))
    .returning();

  revalidatePath(`/w/${updated.slug}`);
  return { success: true };
}

export async function deleteWorkspace(workspaceId: string): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  if (!(await isWorkspaceOwner(workspaceId, profile.id))) {
    return { success: false, error: "เฉพาะเจ้าของเท่านั้นที่ลบ Work Space ได้" };
  }

  await db.delete(workspaces).where(eq(workspaces.id, workspaceId));
  revalidatePath("/explore");
  redirect("/explore");
}

/** public = เข้าร่วมทันที, private = ส่งคำขอ (status: pending) รออนุมัติ */
export async function joinWorkspace(
  workspaceId: string
): Promise<ActionResult<{ status: "active" | "pending" }>> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const ws = await getWorkspaceById(workspaceId);
  if (!ws) return { success: false, error: "ไม่พบ Work Space" };

  const existing = await db
    .select()
    .from(workspaceMembers)
    .where(
      and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.profileId, profile.id))
    )
    .limit(1);

  if (existing[0]) {
    if (existing[0].status === "banned") {
      return { success: false, error: "คุณถูกแบนจาก Work Space นี้" };
    }
    return { success: true, data: { status: existing[0].status as "active" | "pending" } };
  }

  const status = ws.visibility === "public" ? "active" : "pending";
  await db.insert(workspaceMembers).values({
    workspaceId,
    profileId: profile.id,
    role: "member",
    status,
  });

  // private: แจ้งเตือนคำขอไปยัง owner และ moderator ทุกคน
  if (status === "pending") {
    const managers = await db
      .select({ profileId: workspaceMembers.profileId })
      .from(workspaceMembers)
      .where(
        and(
          eq(workspaceMembers.workspaceId, workspaceId),
          eq(workspaceMembers.status, "active"),
          ne(workspaceMembers.role, "member")
        )
      );
    await notifyMany(
      managers.map((m) => m.profileId),
      { actorId: profile.id, type: "join_request", targetType: "workspace", targetId: workspaceId }
    );
  }

  revalidatePath(`/w/${ws.slug}`);
  revalidatePath("/feed");
  return { success: true, data: { status } };
}

/** ออกจาก workspace หรือยกเลิกคำขอเข้าร่วมที่ค้างอยู่ (ลบแถว membership) */
export async function leaveWorkspace(workspaceId: string): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const ws = await getWorkspaceById(workspaceId);
  if (!ws) return { success: false, error: "ไม่พบ Work Space" };
  if (ws.ownerId === profile.id) {
    return { success: false, error: "เจ้าของออกจาก Work Space ของตัวเองไม่ได้ (ต้องลบแทน)" };
  }

  await db
    .delete(workspaceMembers)
    .where(
      and(
        eq(workspaceMembers.workspaceId, workspaceId),
        eq(workspaceMembers.profileId, profile.id),
        // กันคนถูกแบนลบแถวแบนของตัวเองแล้ว join ใหม่
        ne(workspaceMembers.status, "banned")
      )
    );

  revalidatePath(`/w/${ws.slug}`);
  revalidatePath("/feed");
  return { success: true };
}

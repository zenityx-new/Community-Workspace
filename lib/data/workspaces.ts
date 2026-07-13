import { db } from "@/db";
import { workspaces, workspaceMembers, profiles } from "@/db/schema";
import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { Workspace } from "@/db/schema";

export type WorkspaceWithStats = Workspace & {
  memberCount: number;
  postCount: number;
};

// ต้อง alias ตารางใน subquery และอ้างตารางนอกแบบเต็ม (workspaces.id) เอง
// เพราะถ้าใช้ ${workspaces.id} ใน query ที่ไม่มี join Drizzle จะ render เป็น "id" เฉยๆ
// ซึ่งไปชนกับคอลัมน์ id ของตารางใน subquery ทำให้ count ได้ 0 เสมอ
const statsColumns = {
  memberCount: sql<number>`(select count(*) from workspace_members wm where wm.workspace_id = workspaces.id and wm.status = 'active')`.mapWith(Number),
  postCount: sql<number>`(select count(*) from posts p where p.workspace_id = workspaces.id)`.mapWith(Number),
};

export async function getWorkspaceBySlug(slug: string): Promise<WorkspaceWithStats | null> {
  const rows = await db
    .select({ workspace: workspaces, ...statsColumns })
    .from(workspaces)
    .where(eq(workspaces.slug, slug))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  return { ...row.workspace, memberCount: row.memberCount, postCount: row.postCount };
}

export async function getWorkspaceById(id: string): Promise<Workspace | null> {
  const rows = await db.select().from(workspaces).where(eq(workspaces.id, id)).limit(1);
  return rows[0] ?? null;
}

/**
 * รายการ workspace ทั้งหมดสำหรับหน้า Explore เรียงตามจำนวนสมาชิก (แนะนำ) —
 * private ก็แสดงชื่อ/คำอธิบายเพื่อให้คนค้นเจอและส่งคำขอเข้าร่วมได้
 */
export async function listExploreWorkspaces(): Promise<WorkspaceWithStats[]> {
  const rows = await db
    .select({ workspace: workspaces, ...statsColumns })
    .from(workspaces)
    .orderBy(
      desc(sql`(select count(*) from workspace_members wm where wm.workspace_id = workspaces.id and wm.status = 'active')`),
      desc(workspaces.createdAt)
    )
    .limit(50);
  return rows.map((r) => ({ ...r.workspace, memberCount: r.memberCount, postCount: r.postCount }));
}

/** ค้นหา workspace จากชื่อหรือคำอธิบาย */
export async function searchWorkspaces(query: string): Promise<WorkspaceWithStats[]> {
  const pattern = `%${query.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  const rows = await db
    .select({ workspace: workspaces, ...statsColumns })
    .from(workspaces)
    .where(
      sql`(${workspaces.name} ilike ${pattern} or ${workspaces.description} ilike ${pattern})`
    )
    .orderBy(desc(workspaces.createdAt))
    .limit(10);
  return rows.map((r) => ({ ...r.workspace, memberCount: r.memberCount, postCount: r.postCount }));
}

/** workspace ที่ profile เป็นสมาชิก active */
export async function listJoinedWorkspaces(profileId: string): Promise<Workspace[]> {
  const rows = await db
    .select({ workspace: workspaces })
    .from(workspaceMembers)
    .innerJoin(workspaces, eq(workspaceMembers.workspaceId, workspaces.id))
    .where(
      and(eq(workspaceMembers.profileId, profileId), eq(workspaceMembers.status, "active"))
    )
    .orderBy(desc(workspaceMembers.joinedAt));
  return rows.map((r) => r.workspace);
}

export type MemberWithProfile = {
  membershipId: string;
  role: "owner" | "moderator" | "member";
  status: "active" | "pending" | "banned";
  joinedAt: Date;
  profile: { id: string; username: string; displayName: string; avatarUrl: string | null };
};

/** สมาชิกของ workspace ตามสถานะ (ใช้ในหน้าจัดการสมาชิก) */
export async function listWorkspaceMembers(
  workspaceId: string,
  status: "active" | "pending" | "banned"
): Promise<MemberWithProfile[]> {
  const rows = await db
    .select({
      membershipId: workspaceMembers.id,
      role: workspaceMembers.role,
      status: workspaceMembers.status,
      joinedAt: workspaceMembers.joinedAt,
      profile: {
        id: profiles.id,
        username: profiles.username,
        displayName: profiles.displayName,
        avatarUrl: profiles.avatarUrl,
      },
    })
    .from(workspaceMembers)
    .innerJoin(profiles, eq(workspaceMembers.profileId, profiles.id))
    .where(and(eq(workspaceMembers.workspaceId, workspaceId), eq(workspaceMembers.status, status)))
    .orderBy(asc(workspaceMembers.joinedAt));
  return rows;
}

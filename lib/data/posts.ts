import { db } from "@/db";
import { posts, profiles, workspaces } from "@/db/schema";
import { and, desc, eq, sql } from "drizzle-orm";
import type { Post } from "@/db/schema";

export type PostWithMeta = {
  post: Post;
  author: { id: string; username: string; displayName: string; avatarUrl: string | null };
  workspace: { id: string; name: string; slug: string };
  likeCount: number;
  commentCount: number;
  likedByMe: boolean;
};

function metaColumns(viewerProfileId: string | null) {
  return {
    post: posts,
    author: {
      id: profiles.id,
      username: profiles.username,
      displayName: profiles.displayName,
      avatarUrl: profiles.avatarUrl,
    },
    workspace: { id: workspaces.id, name: workspaces.name, slug: workspaces.slug },
    // อ้างตารางนอกแบบเต็ม (posts.id) และ alias ตารางใน subquery เสมอ
    // กันปัญหา Drizzle render คอลัมน์แบบไม่ระบุตารางแล้วชนกันใน subquery
    likeCount: sql<number>`(select count(*) from post_likes pl where pl.post_id = posts.id)`.mapWith(Number),
    commentCount: sql<number>`(select count(*) from comments c where c.post_id = posts.id)`.mapWith(Number),
    likedByMe: viewerProfileId
      ? sql<boolean>`exists(select 1 from post_likes pl where pl.post_id = posts.id and pl.profile_id = ${viewerProfileId})`
      : sql<boolean>`false`,
  };
}

function basePostQuery(viewerProfileId: string | null) {
  return db
    .select(metaColumns(viewerProfileId))
    .from(posts)
    .innerJoin(profiles, eq(posts.authorId, profiles.id))
    .innerJoin(workspaces, eq(posts.workspaceId, workspaces.id));
}

/** โพสทั้งหมดใน workspace (pin ขึ้นก่อน แล้วเรียงใหม่→เก่า) */
export async function listWorkspacePosts(
  workspaceId: string,
  viewerProfileId: string | null
): Promise<PostWithMeta[]> {
  return basePostQuery(viewerProfileId)
    .where(eq(posts.workspaceId, workspaceId))
    .orderBy(desc(posts.isPinned), desc(posts.createdAt))
    .limit(50);
}

/**
 * Feed รวม: โพสจาก workspace ที่เป็นสมาชิก active + โพสของคนที่ follow
 * (โพสของคนที่ follow เห็นเฉพาะใน public workspace — กันเนื้อหา private รั่ว)
 */
export async function listFeedPosts(profileId: string): Promise<PostWithMeta[]> {
  return basePostQuery(profileId)
    .where(
      sql`(
        posts.workspace_id in (
          select wm.workspace_id from workspace_members wm
          where wm.profile_id = ${profileId} and wm.status = 'active'
        )
        or (
          posts.author_id in (
            select f.following_id from follows f where f.follower_id = ${profileId}
          )
          and workspaces.visibility = 'public'
        )
      )`
    )
    .orderBy(desc(posts.createdAt))
    .limit(50);
}

/** เงื่อนไข: โพสอยู่ใน public workspace หรือ private ที่ viewer เป็นสมาชิก active */
function visibleToViewerSql(viewerProfileId: string | null) {
  return viewerProfileId
    ? sql`(workspaces.visibility = 'public' or exists(
        select 1 from workspace_members wm
        where wm.workspace_id = workspaces.id
          and wm.profile_id = ${viewerProfileId}
          and wm.status = 'active'
      ))`
    : sql`workspaces.visibility = 'public'`;
}

/**
 * โพสของ user คนหนึ่งสำหรับหน้าโปรไฟล์ — เห็นเฉพาะโพสใน public workspace
 * หรือใน private workspace ที่ viewer เป็นสมาชิก active
 */
export async function listPostsByAuthor(
  authorProfileId: string,
  viewerProfileId: string | null
): Promise<PostWithMeta[]> {
  return basePostQuery(viewerProfileId)
    .where(and(eq(posts.authorId, authorProfileId), visibleToViewerSql(viewerProfileId)))
    .orderBy(desc(posts.createdAt))
    .limit(50);
}

/** ค้นหาโพสจากเนื้อหา (เห็นเฉพาะโพสที่ viewer มีสิทธิ์เห็น) */
export async function searchPosts(
  query: string,
  viewerProfileId: string | null
): Promise<PostWithMeta[]> {
  const pattern = `%${query.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;
  return basePostQuery(viewerProfileId)
    .where(and(sql`${posts.content} ilike ${pattern}`, visibleToViewerSql(viewerProfileId)))
    .orderBy(desc(posts.createdAt))
    .limit(10);
}

/** โพสยอดนิยม (like มากสุด) จาก public workspace — สำหรับหน้า Explore */
export async function listPopularPosts(viewerProfileId: string | null): Promise<PostWithMeta[]> {
  return basePostQuery(viewerProfileId)
    .where(eq(workspaces.visibility, "public"))
    .orderBy(
      desc(sql`(select count(*) from post_likes pl where pl.post_id = posts.id)`),
      desc(posts.createdAt)
    )
    .limit(5);
}

export async function getPostWithMeta(
  postId: string,
  viewerProfileId: string | null
): Promise<PostWithMeta | null> {
  const rows = await basePostQuery(viewerProfileId).where(eq(posts.id, postId)).limit(1);
  return rows[0] ?? null;
}

export async function getPostById(postId: string): Promise<Post | null> {
  const rows = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
  return rows[0] ?? null;
}

import { db } from "@/db";
import { comments, profiles } from "@/db/schema";
import { asc, eq, sql } from "drizzle-orm";
import type { Comment } from "@/db/schema";

export type CommentWithMeta = {
  comment: Comment;
  author: { id: string; username: string; displayName: string; avatarUrl: string | null };
  likeCount: number;
  likedByMe: boolean;
};

/**
 * คอมเมนต์ทั้งหมดของโพส (รวม reply) เรียงเก่า→ใหม่ พร้อมยอด like
 * การจัดกลุ่ม parent/reply ทำที่ layer แสดงผล
 */
export async function listPostComments(
  postId: string,
  viewerProfileId: string | null
): Promise<CommentWithMeta[]> {
  return db
    .select({
      comment: comments,
      author: {
        id: profiles.id,
        username: profiles.username,
        displayName: profiles.displayName,
        avatarUrl: profiles.avatarUrl,
      },
      // อ้างตารางนอกแบบเต็ม + alias ตารางใน กัน Drizzle render คอลัมน์ชนกัน
      likeCount: sql<number>`(select count(*) from comment_likes cl where cl.comment_id = comments.id)`.mapWith(Number),
      likedByMe: viewerProfileId
        ? sql<boolean>`exists(select 1 from comment_likes cl where cl.comment_id = comments.id and cl.profile_id = ${viewerProfileId})`
        : sql<boolean>`false`,
    })
    .from(comments)
    .innerJoin(profiles, eq(comments.authorId, profiles.id))
    .where(eq(comments.postId, postId))
    .orderBy(asc(comments.createdAt));
}

export async function getCommentById(commentId: string): Promise<Comment | null> {
  const rows = await db.select().from(comments).where(eq(comments.id, commentId)).limit(1);
  return rows[0] ?? null;
}

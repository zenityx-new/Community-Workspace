"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { comments, commentLikes } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentProfile } from "@/lib/auth/session";
import { canDeleteComment, canInteractInWorkspace } from "@/lib/auth/permissions";
import { createCommentSchema } from "@/lib/validations/comment";
import { getPostById } from "@/lib/data/posts";
import { getWorkspaceById } from "@/lib/data/workspaces";
import { getCommentById } from "@/lib/data/comments";
import { getProfilesByUsernames } from "@/lib/data/profiles";
import { extractMentions } from "@/lib/mentions";
import { notify, notifyMany } from "@/lib/notifications";
import type { ActionResult } from "@/lib/types";

export async function createComment(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const parsed = createCommentSchema.safeParse({
    postId: formData.get("postId"),
    parentCommentId: formData.get("parentCommentId") || undefined,
    content: formData.get("content"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const post = await getPostById(parsed.data.postId);
  if (!post) return { success: false, error: "ไม่พบโพส" };

  const workspace = await getWorkspaceById(post.workspaceId);
  if (!workspace) return { success: false, error: "ไม่พบ Work Space" };
  if (!(await canInteractInWorkspace(workspace, profile.id))) {
    return { success: false, error: "ต้องเป็นสมาชิกจึงจะคอมเมนต์ได้" };
  }

  // nested reply ลึก 1 ชั้น: ถ้า reply ใส่ reply ให้ผูกกับ parent ตัวบนสุดแทน
  let parentCommentId: string | null = null;
  let parentAuthorId: string | null = null;
  if (parsed.data.parentCommentId) {
    const parent = await getCommentById(parsed.data.parentCommentId);
    if (!parent || parent.postId !== post.id) {
      return { success: false, error: "ไม่พบคอมเมนต์ที่ต้องการตอบกลับ" };
    }
    parentCommentId = parent.parentCommentId ?? parent.id;
    parentAuthorId = parent.authorId;
  }

  await db.insert(comments).values({
    postId: post.id,
    authorId: profile.id,
    parentCommentId,
    content: parsed.data.content,
  });

  // แจ้งเตือน: reply → เจ้าของคอมเมนต์, comment → เจ้าของโพส, mention → คนที่ถูกพูดถึง
  // ใช้ Set กันเด้งซ้ำถ้าเป็นคนเดียวกัน (เจ้าของคอมเมนต์สำคัญกว่าเจ้าของโพส)
  const notified = new Set<string>([profile.id]);
  if (parentAuthorId && !notified.has(parentAuthorId)) {
    notified.add(parentAuthorId);
    await notify({
      recipientId: parentAuthorId,
      actorId: profile.id,
      type: "reply",
      targetType: "post",
      targetId: post.id,
    });
  }
  if (!notified.has(post.authorId)) {
    notified.add(post.authorId);
    await notify({
      recipientId: post.authorId,
      actorId: profile.id,
      type: "comment",
      targetType: "post",
      targetId: post.id,
    });
  }
  const mentioned = await getProfilesByUsernames(extractMentions(parsed.data.content));
  await notifyMany(
    mentioned.filter((m) => !notified.has(m.id)).map((m) => m.id),
    { actorId: profile.id, type: "mention", targetType: "post", targetId: post.id }
  );

  revalidatePath(`/p/${post.id}`);
  revalidatePath(`/w/${workspace.slug}`);
  return { success: true };
}

export async function deleteComment(commentId: string): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const comment = await getCommentById(commentId);
  if (!comment) return { success: false, error: "ไม่พบคอมเมนต์" };

  const post = await getPostById(comment.postId);
  if (!post) return { success: false, error: "ไม่พบโพส" };

  if (!(await canDeleteComment(comment, post.workspaceId, profile.id))) {
    return { success: false, error: "คุณไม่มีสิทธิ์ลบคอมเมนต์นี้" };
  }

  await db.delete(comments).where(eq(comments.id, commentId));
  revalidatePath(`/p/${post.id}`);
  return { success: true };
}

export async function toggleCommentLike(
  commentId: string
): Promise<ActionResult<{ liked: boolean }>> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const comment = await getCommentById(commentId);
  if (!comment) return { success: false, error: "ไม่พบคอมเมนต์" };

  const post = await getPostById(comment.postId);
  if (!post) return { success: false, error: "ไม่พบโพส" };

  const workspace = await getWorkspaceById(post.workspaceId);
  if (!workspace) return { success: false, error: "ไม่พบ Work Space" };
  if (!(await canInteractInWorkspace(workspace, profile.id))) {
    return { success: false, error: "ต้องเป็นสมาชิกจึงจะกดถูกใจได้" };
  }

  const existing = await db
    .select()
    .from(commentLikes)
    .where(and(eq(commentLikes.commentId, commentId), eq(commentLikes.profileId, profile.id)))
    .limit(1);

  let liked: boolean;
  if (existing[0]) {
    await db.delete(commentLikes).where(eq(commentLikes.id, existing[0].id));
    liked = false;
  } else {
    await db.insert(commentLikes).values({ commentId, profileId: profile.id });
    liked = true;
    await notify({
      recipientId: comment.authorId,
      actorId: profile.id,
      type: "like_comment",
      targetType: "comment",
      targetId: comment.id,
    });
  }

  revalidatePath(`/p/${post.id}`);
  return { success: true, data: { liked } };
}

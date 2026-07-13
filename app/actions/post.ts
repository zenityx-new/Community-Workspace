"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { posts, postLikes } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentProfile } from "@/lib/auth/session";
import {
  canPostInWorkspace,
  canEditPost,
  canDeletePost,
  canInteractInWorkspace,
} from "@/lib/auth/permissions";
import { createPostSchema, updatePostSchema } from "@/lib/validations/post";
import { getPostById } from "@/lib/data/posts";
import { getWorkspaceById } from "@/lib/data/workspaces";
import { getProfilesByUsernames } from "@/lib/data/profiles";
import { extractMentions } from "@/lib/mentions";
import { notify, notifyMany } from "@/lib/notifications";
import type { ActionResult } from "@/lib/types";

async function revalidatePostPaths(workspaceId: string, postId?: string) {
  const ws = await getWorkspaceById(workspaceId);
  if (ws) revalidatePath(`/w/${ws.slug}`);
  if (postId) revalidatePath(`/p/${postId}`);
  revalidatePath("/feed");
}

export async function createPost(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const parsed = createPostSchema.safeParse({
    workspaceId: formData.get("workspaceId"),
    content: formData.get("content"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  if (!(await canPostInWorkspace(parsed.data.workspaceId, profile.id))) {
    return { success: false, error: "ต้องเข้าร่วม Work Space ก่อนจึงจะโพสได้" };
  }

  const [created] = await db
    .insert(posts)
    .values({
      workspaceId: parsed.data.workspaceId,
      authorId: profile.id,
      content: parsed.data.content,
    })
    .returning();

  // แจ้งเตือนคนที่ถูก mention (@username)
  const mentioned = await getProfilesByUsernames(extractMentions(parsed.data.content));
  await notifyMany(
    mentioned.map((m) => m.id),
    { actorId: profile.id, type: "mention", targetType: "post", targetId: created.id }
  );

  await revalidatePostPaths(parsed.data.workspaceId);
  return { success: true };
}

export async function updatePost(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const parsed = updatePostSchema.safeParse({
    postId: formData.get("postId"),
    content: formData.get("content"),
  });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const post = await getPostById(parsed.data.postId);
  if (!post) return { success: false, error: "ไม่พบโพส" };
  if (!canEditPost(post, profile.id)) {
    return { success: false, error: "แก้ไขได้เฉพาะโพสของตัวเอง" };
  }

  await db
    .update(posts)
    .set({ content: parsed.data.content, updatedAt: new Date() })
    .where(eq(posts.id, post.id));

  await revalidatePostPaths(post.workspaceId, post.id);
  return { success: true };
}

export async function deletePost(postId: string): Promise<ActionResult> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const post = await getPostById(postId);
  if (!post) return { success: false, error: "ไม่พบโพส" };
  if (!(await canDeletePost(post, profile.id))) {
    return { success: false, error: "คุณไม่มีสิทธิ์ลบโพสนี้" };
  }

  await db.delete(posts).where(eq(posts.id, postId));
  await revalidatePostPaths(post.workspaceId);
  return { success: true };
}

export async function togglePostLike(postId: string): Promise<ActionResult<{ liked: boolean }>> {
  const profile = await getCurrentProfile();
  if (!profile) return { success: false, error: "กรุณาเข้าสู่ระบบก่อน" };

  const post = await getPostById(postId);
  if (!post) return { success: false, error: "ไม่พบโพส" };

  const workspace = await getWorkspaceById(post.workspaceId);
  if (!workspace) return { success: false, error: "ไม่พบ Work Space" };
  if (!(await canInteractInWorkspace(workspace, profile.id))) {
    return { success: false, error: "ต้องเป็นสมาชิกจึงจะกดถูกใจได้" };
  }

  const existing = await db
    .select()
    .from(postLikes)
    .where(and(eq(postLikes.postId, postId), eq(postLikes.profileId, profile.id)))
    .limit(1);

  let liked: boolean;
  if (existing[0]) {
    await db.delete(postLikes).where(eq(postLikes.id, existing[0].id));
    liked = false;
  } else {
    await db.insert(postLikes).values({ postId, profileId: profile.id });
    liked = true;
    await notify({
      recipientId: post.authorId,
      actorId: profile.id,
      type: "like_post",
      targetType: "post",
      targetId: post.id,
    });
  }

  await revalidatePostPaths(post.workspaceId, postId);
  return { success: true, data: { liked } };
}

import { z } from "zod";

export const createPostSchema = z.object({
  workspaceId: z.string().uuid(),
  content: z
    .string()
    .trim()
    .min(1, "กรุณาพิมพ์เนื้อหาโพส")
    .max(10000, "โพสต้องไม่เกิน 10,000 ตัวอักษร"),
});

export const updatePostSchema = z.object({
  postId: z.string().uuid(),
  content: z
    .string()
    .trim()
    .min(1, "กรุณาพิมพ์เนื้อหาโพส")
    .max(10000, "โพสต้องไม่เกิน 10,000 ตัวอักษร"),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;

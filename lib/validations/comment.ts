import { z } from "zod";

export const createCommentSchema = z.object({
  postId: z.string().uuid(),
  parentCommentId: z.string().uuid().optional(),
  content: z
    .string()
    .trim()
    .min(1, "กรุณาพิมพ์คอมเมนต์")
    .max(5000, "คอมเมนต์ต้องไม่เกิน 5,000 ตัวอักษร"),
});

export type CreateCommentInput = z.infer<typeof createCommentSchema>;

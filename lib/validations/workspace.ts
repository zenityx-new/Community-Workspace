import { z } from "zod";

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "ชื่อ Work Space ต้องยาวอย่างน้อย 3 ตัวอักษร")
    .max(100, "ชื่อ Work Space ต้องไม่เกิน 100 ตัวอักษร"),
  description: z.string().trim().max(1000, "คำอธิบายต้องไม่เกิน 1,000 ตัวอักษร").optional(),
  rules: z.string().trim().max(5000, "กฎต้องไม่เกิน 5,000 ตัวอักษร").optional(),
  visibility: z.enum(["public", "private"], { message: "รูปแบบความเป็นส่วนตัวไม่ถูกต้อง" }),
});

export const updateWorkspaceSchema = createWorkspaceSchema;

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;

import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().trim().email("อีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร"),
  username: z
    .string()
    .trim()
    .min(3, "username ต้องยาวอย่างน้อย 3 ตัวอักษร")
    .max(30, "username ต้องไม่เกิน 30 ตัวอักษร")
    .regex(/^[a-z0-9_]+$/, "username ใช้ได้เฉพาะ a-z, 0-9 และ _ เท่านั้น"),
  displayName: z
    .string()
    .trim()
    .min(1, "กรุณากรอกชื่อที่แสดง")
    .max(60, "ชื่อที่แสดงต้องไม่เกิน 60 ตัวอักษร"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("อีเมลไม่ถูกต้อง"),
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

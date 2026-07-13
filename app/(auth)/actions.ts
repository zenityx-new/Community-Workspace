"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { loginSchema, registerSchema } from "@/lib/validations/auth";
import { getProfileByUsername } from "@/lib/data/profiles";
import type { ActionResult } from "@/lib/types";

export async function register(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    username: formData.get("username"),
    displayName: formData.get("displayName"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }
  const { email, password, username, displayName } = parsed.data;

  try {
    const existing = await getProfileByUsername(username);
    if (existing) {
      return { success: false, error: "username นี้ถูกใช้แล้ว กรุณาเลือกใหม่" };
    }
  } catch {
    return { success: false, error: "เชื่อมต่อฐานข้อมูลไม่ได้ — ตรวจสอบการตั้งค่า .env.local" };
  }

  // ใช้ Admin API สร้างผู้ใช้แบบยืนยันอีเมลแล้วทันที (email_confirm: true)
  // แทน signUp() ปกติ เพื่อไม่ให้ Supabase ส่งอีเมลยืนยันเลยแม้แต่ฉบับเดียว —
  // สมัครแล้วใช้งานได้ทันทีตามนโยบายของแอป และไม่มีทางโดน email rate limit
  let adminClient;
  try {
    adminClient = createAdminClient();
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "ตั้งค่า Supabase ไม่ครบ — ตรวจสอบ .env.local",
    };
  }

  const { data, error } = await adminClient.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    // trigger handle_new_user ฝั่ง DB จะอ่านค่านี้ไปสร้างแถว profiles
    user_metadata: { username, display_name: displayName },
  });

  if (error || !data.user) {
    if (error?.message.includes("already been registered")) {
      return { success: false, error: "อีเมลนี้ถูกใช้สมัครแล้ว" };
    }
    return { success: false, error: `สมัครไม่สำเร็จ: ${error?.message ?? "unknown error"}` };
  }

  const supabase = await createClient();
  const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
  if (signInError) {
    // สร้างบัญชีสำเร็จแล้วแต่ล็อกอินอัตโนมัติไม่ได้ — ให้ไปกรอกเข้าสู่ระบบเอง
    redirect("/login?message=registered");
  }

  redirect("/feed");
}

export async function login(
  _prevState: ActionResult | null,
  formData: FormData
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error) {
    if (error.message.includes("Invalid login credentials")) {
      return { success: false, error: "อีเมลหรือรหัสผ่านไม่ถูกต้อง" };
    }
    if (error.message.includes("Email not confirmed")) {
      return { success: false, error: "กรุณายืนยันอีเมลก่อนเข้าสู่ระบบ" };
    }
    return { success: false, error: `เข้าสู่ระบบไม่สำเร็จ: ${error.message}` };
  }

  redirect("/feed");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

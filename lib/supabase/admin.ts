import { createClient } from "@supabase/supabase-js";

/**
 * Admin client ใช้ service_role key — สิทธิ์สูงสุด ห้าม import จาก client component เด็ดขาด
 * ใช้เฉพาะใน Server Action สำหรับ auth.admin.* (เช่น createUser แบบ email_confirm: true
 * เพื่อข้ามการส่งอีเมลยืนยัน — กัน "email rate limit exceeded" จาก Supabase free tier)
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceRoleKey) {
    throw new Error(
      "SUPABASE_SERVICE_ROLE_KEY is not set — ตั้งค่าใน .env.local ก่อน (ดูวิธีใน README.md)"
    );
  }
  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

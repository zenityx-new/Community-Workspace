import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { getProfileByAuthUserId } from "@/lib/data/profiles";
import type { Profile } from "@/db/schema";

// cache() ต่อ request — เรียกซ้ำจากหลาย component ใน render เดียวไม่ยิง query ซ้ำ
export const getAuthUser = cache(async () => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  return data.user;
});

export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const user = await getAuthUser();
  if (!user) return null;
  try {
    return await getProfileByAuthUserId(user.id);
  } catch {
    return null;
  }
});

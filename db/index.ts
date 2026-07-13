import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Db = ReturnType<typeof drizzle<typeof schema>>;

declare global {
  var __db: Db | undefined;
}

// init แบบ lazy: สร้าง connection ตอนถูก query ครั้งแรกเท่านั้น
// เพื่อให้ `next build` ผ่านได้แม้ยังไม่ได้ตั้งค่า DATABASE_URL
function initDb(): Db {
  if (globalThis.__db) return globalThis.__db;

  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not set — ตั้งค่าใน .env.local ก่อน (ดูวิธีใน README.md)");
  }
  // prepare: false จำเป็นสำหรับ Supabase transaction pooler (pgbouncer)
  const client = postgres(url, { prepare: false });
  const instance = drizzle(client, { schema });
  // เก็บบน globalThis กัน hot-reload สร้าง connection ซ้ำตอน dev
  globalThis.__db = instance;
  return instance;
}

export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    const instance = initDb();
    const value = instance[prop as keyof Db];
    return typeof value === "function" ? (value as (...args: unknown[]) => unknown).bind(instance) : value;
  },
});

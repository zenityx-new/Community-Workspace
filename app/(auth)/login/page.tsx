import Link from "next/link";
import type { Metadata } from "next";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "เข้าสู่ระบบ" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const { message } = await searchParams;

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">เข้าสู่ระบบ</h1>
      {message === "registered" && (
        <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700 dark:bg-amber-950 dark:text-amber-400">
          สมัครสำเร็จแล้ว กรุณาเข้าสู่ระบบด้วยอีเมลและรหัสผ่านที่ตั้งไว้
        </p>
      )}
      <LoginForm />
      <p className="text-center text-sm text-zinc-500">
        ยังไม่มีบัญชี?{" "}
        <Link href="/register" className="text-indigo-600 hover:underline dark:text-indigo-400">
          สมัครสมาชิก
        </Link>
      </p>
    </div>
  );
}

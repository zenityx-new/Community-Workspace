import Link from "next/link";
import type { Metadata } from "next";
import { RegisterForm } from "./RegisterForm";

export const metadata: Metadata = { title: "สมัครสมาชิก" };

export default function RegisterPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">สมัครสมาชิก</h1>
      <RegisterForm />
      <p className="text-center text-sm text-zinc-500">
        มีบัญชีอยู่แล้ว?{" "}
        <Link href="/login" className="text-indigo-600 hover:underline dark:text-indigo-400">
          เข้าสู่ระบบ
        </Link>
      </p>
    </div>
  );
}

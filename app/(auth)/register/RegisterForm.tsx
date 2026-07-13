"use client";

import { useActionState } from "react";
import { register } from "../actions";

const inputClass =
  "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:ring-indigo-950";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(register, null);

  return (
    <form action={formAction} className="space-y-4">
      {state && !state.success && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor="displayName" className="mb-1.5 block text-sm font-medium">
          ชื่อที่แสดง
        </label>
        <input
          id="displayName"
          name="displayName"
          required
          maxLength={60}
          placeholder="เช่น สมชาย ใจดี"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="username" className="mb-1.5 block text-sm font-medium">
          Username
        </label>
        <input
          id="username"
          name="username"
          required
          minLength={3}
          maxLength={30}
          pattern="[a-z0-9_]+"
          title="ใช้ได้เฉพาะ a-z, 0-9 และ _"
          placeholder="เช่น somchai_dev (a-z, 0-9, _ เท่านั้น)"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
          อีเมล
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="เช่น somchai@example.com"
          className={inputClass}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
          รหัสผ่าน
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="อย่างน้อย 8 ตัวอักษร"
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-indigo-600 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-50"
      >
        {pending ? "กำลังสมัคร..." : "สมัครสมาชิก"}
      </button>
      <p className="text-center text-xs text-zinc-400">สมัครเสร็จแล้วเข้าใช้งานได้ทันที</p>
    </form>
  );
}

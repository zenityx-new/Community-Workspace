export function SetupNotice({ error }: { error?: unknown }) {
  const message = error instanceof Error ? error.message : undefined;
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-amber-300 bg-amber-50 p-6 text-center dark:border-amber-800 dark:bg-amber-950">
      <h2 className="font-semibold text-amber-800 dark:text-amber-300">ยังเชื่อมต่อฐานข้อมูลไม่ได้</h2>
      <p className="mt-2 text-sm text-amber-700 dark:text-amber-400">
        กรุณาตั้งค่า Supabase และไฟล์ <code className="font-mono">.env.local</code> ก่อน
        — ดูขั้นตอนใน <code className="font-mono">README.md</code>
      </p>
      {message && (
        <p className="mt-3 break-all rounded bg-amber-100 p-2 text-xs text-amber-600 dark:bg-amber-900 dark:text-amber-400">
          {message}
        </p>
      )}
    </div>
  );
}

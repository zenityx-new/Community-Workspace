import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth/session";
import { createWorkspace } from "@/app/actions/workspace";
import { WorkspaceForm } from "@/components/workspace/WorkspaceForm";

export const metadata: Metadata = { title: "สร้าง Work Space" };
export const dynamic = "force-dynamic";

export default async function NewWorkspacePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">สร้าง Work Space ใหม่</h1>
        <p className="mt-1 text-sm text-zinc-500">
          พื้นที่พูดคุยตามหัวข้อของคุณ — เลือกได้ทั้งแบบสาธารณะและส่วนตัว
        </p>
      </div>
      <WorkspaceForm action={createWorkspace} submitLabel="สร้าง Work Space" />
    </div>
  );
}

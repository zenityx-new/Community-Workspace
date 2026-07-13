import Link from "next/link";
import { MENTION_RE } from "@/lib/mentions";

/** แสดงข้อความโพส/คอมเมนต์ พร้อมแปลง @username เป็นลิงก์โปรไฟล์ */
export function RichContent({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let key = 0;

  for (const match of text.matchAll(MENTION_RE)) {
    const index = match.index ?? 0;
    if (index > lastIndex) parts.push(text.slice(lastIndex, index));
    const username = match[1];
    parts.push(
      <Link
        key={key++}
        href={`/u/${username}`}
        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        @{username}
      </Link>
    );
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));

  return <>{parts}</>;
}

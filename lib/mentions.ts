// รูปแบบเดียวกับ validation ของ username: a-z, 0-9, _ ยาว 3-30 ตัว
export const MENTION_RE = /@([a-z0-9_]{3,30})/g;

/** ดึง username ที่ถูก mention (@username) จากเนื้อหา — unique, lowercase */
export function extractMentions(content: string): string[] {
  const found = new Set<string>();
  for (const match of content.matchAll(MENTION_RE)) {
    found.add(match[1]);
  }
  return [...found];
}

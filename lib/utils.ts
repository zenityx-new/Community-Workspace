/** สร้าง slug จากชื่อ (ตัดอักขระที่ไม่ใช่ a-z0-9 ทิ้ง) + suffix สุ่มกันซ้ำ — รองรับชื่อภาษาไทยด้วย fallback "ws" */
export function generateSlug(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 6);
  return `${base.length >= 3 ? base : "ws"}-${suffix}`;
}

/** แสดงเวลาแบบย่อ เช่น "5 นาทีที่แล้ว" */
export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "เมื่อครู่";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ชั่วโมงที่แล้ว`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} วันที่แล้ว`;
  return date.toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" });
}

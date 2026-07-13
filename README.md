# Community Workspace Platform

เว็บแอป Community แบบ Facebook-like ที่มีระบบ **Work Space** เป็นหน่วยหลักในการรวมกลุ่มสนทนาตามหัวข้อ

สร้างด้วย Next.js (App Router) + Supabase (Auth/Postgres) + Drizzle ORM + Tailwind CSS + Zod

🌐 **Production:** https://community-ten-zeta.vercel.app (Vercel, region Singapore)

## สถานะปัจจุบัน — Phase 1 + 2 + 3 เสร็จแล้ว

**Phase 1 (Core Foundation)**
- ✅ สมัครสมาชิก / เข้าสู่ระบบ / ออกจากระบบ (Email + Password)
- ✅ สร้าง profile อัตโนมัติเมื่อสมัคร (ผ่าน Postgres trigger)
- ✅ สร้าง / แก้ไข / ลบ Work Space
- ✅ เข้าร่วม / ออกจาก Work Space
- ✅ โพส / แก้ไข / ลบโพส, คอมเมนต์ / ลบคอมเมนต์, กดถูกใจโพส
- ✅ ฟีด, หน้า Explore, หน้าโปรไฟล์

**Phase 2 (Community Features)**
- ✅ Private Work Space + ส่งคำขอเข้าร่วม / อนุมัติ / ปฏิเสธ
- ✅ หน้าจัดการสมาชิก: เลื่อนตำแหน่ง Moderator, ลบสมาชิก, แบน / ปลดแบน
- ✅ ตอบกลับคอมเมนต์ (nested reply 1 ชั้น)
- ✅ กดถูกใจคอมเมนต์
- ✅ Follow / Unfollow ผู้ใช้ + หน้ารายชื่อผู้ติดตาม / กำลังติดตาม
- ✅ ฟีดรวม: โพสจาก Work Space ที่เข้าร่วม + โพสของคนที่ follow

**Phase 3 (Engagement & Notification)**
- ✅ ระบบแจ้งเตือนครบทุกประเภท: like โพส/คอมเมนต์, คอมเมนต์, ตอบกลับ, mention, follow, คำขอเข้าร่วม, อนุมัติคำขอ
- ✅ กระดิ่งแจ้งเตือนบน Navbar พร้อม badge จำนวนที่ยังไม่อ่าน + หน้ารวมแจ้งเตือน + อ่านทั้งหมด
- ✅ Mention @username ในโพส/คอมเมนต์ (แจ้งเตือน + แสดงเป็นลิงก์)
- ✅ ค้นหา Work Space / ผู้ใช้ / โพส (`/search` + ช่องค้นหาบน Navbar)
- ✅ Explore: Work Space แนะนำ (เรียงตามสมาชิก) + โพสยอดนิยม

Phase ถัดไป (ยังไม่ทำ): report/admin dashboard, rate limiting, realtime, อัปโหลดรูป — ดูรายละเอียดใน `CLAUDE.md`

## Deploy

Deploy อยู่บน Vercel แล้ว (โปรเจกต์ `community`, region `sin1` ใกล้ Supabase Singapore)

```bash
npx vercel deploy --prod   # deploy เวอร์ชันใหม่
```

Environment variables ตั้งไว้บน Vercel ครบ 4 ตัวแล้ว (แก้ได้ที่ Vercel Dashboard → Settings → Environment Variables)

## วิธีติดตั้ง (ทำครั้งแรกครั้งเดียว)

### 1. สร้างโปรเจกต์ Supabase

1. ไปที่ [supabase.com](https://supabase.com) → สมัคร/เข้าสู่ระบบ → **New project**
2. ตั้งชื่อโปรเจกต์ เลือก region ใกล้ผู้ใช้ (แนะนำ Singapore `ap-southeast-1`) และตั้ง **Database Password** (จดไว้ ต้องใช้ในขั้นตอนถัดไป)
3. รอโปรเจกต์สร้างเสร็จ (~2 นาที)

### 2. รัน migration สร้างตาราง

1. ใน Supabase Dashboard ไปที่ **SQL Editor**
2. เปิดไฟล์ [`supabase/migrations/0000_init.sql`](supabase/migrations/0000_init.sql) ในโปรเจกต์นี้ คัดลอกเนื้อหาทั้งหมด
3. วางใน SQL Editor แล้วกด **Run** — จะได้ตารางทั้งหมด + trigger สร้าง profile อัตโนมัติ

### 3. ตั้งค่า environment variables

```bash
cp .env.example .env.local
```

แล้วกรอกค่าใน `.env.local`:

| ตัวแปร | หาได้จาก |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Dashboard → Project Settings → **API** → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Dashboard → Project Settings → **API Keys** → `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Dashboard → Project Settings → **API Keys** → `service_role` **secret** key — ห้ามเผยแพร่ ใช้ฝั่งเซิร์ฟเวอร์เท่านั้น (ทำให้สมัครสมาชิกแล้วเข้าใช้งานได้ทันทีโดยไม่ต้องส่งอีเมลยืนยัน) |
| `DATABASE_URL` | Dashboard → Connect (ปุ่มบนแถบด้านบน) → **Transaction pooler** → คัดลอก URI แล้วแทน `[YOUR-PASSWORD]` ด้วยรหัสผ่านฐานข้อมูลจากขั้นตอนที่ 1 |

> หมายเหตุ: แอปนี้สมัครสมาชิกผ่าน Supabase Admin API (`email_confirm: true`) จึงไม่ต้องปิด "Confirm email" ในหน้า Authentication settings ก็ได้ — ผู้ใช้เข้าระบบได้ทันทีหลังสมัครเสมอ ไม่มีอีเมลยืนยันถูกส่งออกไป จึงไม่มีทางโดน "email rate limit"

### 4. รันแอป

```bash
npm install
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000) → สมัครสมาชิก → สร้าง Work Space → โพสได้เลย 🎉

## คำสั่งที่ใช้บ่อย

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | รัน dev server |
| `npm run build` | build สำหรับ production |
| `npm run lint` | ตรวจ ESLint |
| `npx drizzle-kit generate` | สร้าง migration ใหม่หลังแก้ `db/schema.ts` |

## โครงสร้างโปรเจกต์

```
app/
  (auth)/            # login, register + server actions ของ auth
  (main)/            # หน้าหลักทั้งหมด (feed, explore, w/, p/, u/)
  actions/           # server actions: workspace, post, comment
db/                  # Drizzle schema + client
lib/
  auth/              # session + permissions (เช็คสิทธิ์รวมที่เดียว)
  data/              # data access layer (ห้าม query ตรงจาก component)
  validations/       # Zod schemas
  supabase/          # Supabase client (browser/server)
components/          # UI components แยกตามโดเมน
supabase/migrations/ # SQL migration สำหรับรันใน Supabase
```

รายละเอียดสเปคเต็ม, ตารางสิทธิ์ และ roadmap ทุก Phase อยู่ใน [`CLAUDE.md`](CLAUDE.md)

## Deploy บน Vercel

1. push โค้ดขึ้น GitHub
2. Import โปรเจกต์ใน [vercel.com](https://vercel.com)
3. ตั้ง Environment Variables 3 ตัวเดียวกับ `.env.local`
4. Deploy

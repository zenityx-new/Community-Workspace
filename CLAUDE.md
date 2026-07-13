# CLAUDE.md — Community Workspace Platform

คู่มือโปรเจกต์สำหรับ Claude Code ใช้ในการพัฒนาเว็บแอปพลิเคชัน Community แบบ Facebook-like ที่มีระบบ "Work Space" เป็นหน่วยหลักในการรวมกลุ่มสนทนาตามหัวข้อ

---

## 1. ภาพรวมโปรเจกต์ (Project Overview)

เว็บแอป Community ที่ผู้ใช้สามารถสร้าง **Work Space** (พื้นที่หัวข้อเฉพาะ คล้าย Group/Forum) เพื่อพูดคุยกัน ภายใน Work Space สามารถโพส, ถูกใจ, คอมเมนต์ได้ โดยการมีปฏิสัมพันธ์ (Like/Comment/Post) ต้อง Login ก่อนเท่านั้น ส่วนการดูเนื้อหาแบบ Public เปิดให้บุคคลทั่วไปเข้าถึงได้

### เป้าหมายหลัก
- สร้างพื้นที่สนทนาแบบแบ่งหัวข้อ (Work Space) ที่จัดการสิทธิ์ Public/Private ได้
- ระบบโซเชียลพื้นฐานครบ: Profile, Follow, Feed, Notification
- Moderation เบื้องต้น: Report, Admin จัดการเนื้อหา

---

## 2. Tech Stack

| ส่วนงาน | เทคโนโลยี | หมายเหตุ |
|---|---|---|
| Framework | Next.js 14+ (App Router) | Deploy บน Vercel |
| Hosting | Vercel | Edge/Serverless Functions |
| Database | Supabase (Postgres) | |
| ORM | Drizzle ORM | ใช้ driver `postgres-js` เชื่อม Supabase Postgres |
| Auth | Supabase Auth | Email/Password + OAuth (Google เป็นอย่างน้อย) |
| Storage | Supabase Storage | เก็บรูปโปรไฟล์, รูปปก, รูป/ไฟล์แนบโพส |
| Realtime (Phase 2+) | Supabase Realtime | แจ้งเตือนและคอมเมนต์แบบ live |
| Styling | Tailwind CSS | |
| Validation | Zod | ใช้ทั้ง client-side form validation และ server action validation |
| State (client) | React Server Components + minimal client state (Zustand ถ้าจำเป็น) | |

### เหตุผลการเลือก Stack
- Supabase รวม Auth + DB + Storage + Realtime ไว้ที่เดียว ลด infra ที่ต้องดูแลเอง เทียบกับการแยก Lucia Auth + Cloudflare D1/R2
- Drizzle ORM เขียน pattern เดียวกันได้ทั้ง SQLite (D1) และ Postgres (Supabase) — เปลี่ยน driver แต่ syntax หลักคล้ายเดิม
- Vercel + Next.js App Router เป็น combo ที่ deploy ง่ายที่สุดสำหรับ Next.js โดยเฉพาะ

---

## 3. Feature List ทั้งหมด

### 3.1 Authentication & Onboarding
- [ ] สมัครสมาชิก / เข้าสู่ระบบด้วย Email + Password
- [ ] เข้าสู่ระบบด้วย OAuth (Google)
- [ ] ยืนยันอีเมล (Email verification)
- [ ] ลืมรหัสผ่าน / รีเซ็ตรหัสผ่าน
- [ ] สร้าง Profile อัตโนมัติเมื่อสมัครสมาชิกใหม่ (ผ่าน Supabase trigger/Edge Function)
- [ ] หน้า Onboarding ตั้งค่า username, avatar ครั้งแรก

### 3.2 User Profile
- [ ] ดูโปรไฟล์ผู้ใช้ (avatar, cover, display name, bio, จำนวน follower/following, จำนวนโพส)
- [ ] แก้ไขโปรไฟล์: avatar, cover photo, display name, username, bio, ลิงก์โซเชียล
- [ ] ตั้งค่าความเป็นส่วนตัว (ใครดูโปรไฟล์/โพสได้บ้าง — Phase 2)
- [ ] ดูรายการโพสทั้งหมดของตัวเอง (Activity)
- [ ] Follow / Unfollow ผู้ใช้คนอื่น
- [ ] ดูรายชื่อ Follower / Following

### 3.3 Work Space
- [ ] สร้าง Work Space ใหม่ (ชื่อ, คำอธิบาย, รูปปก, visibility: public/private)
- [ ] แก้ไขข้อมูล Work Space (เฉพาะ owner/moderator)
- [ ] ลบ Work Space (เฉพาะ owner)
- [ ] เข้าร่วม Work Space (public = เข้าได้ทันที, private = ส่งคำขอรออนุมัติ)
- [ ] ออกจาก Work Space
- [ ] อนุมัติ/ปฏิเสธคำขอเข้าร่วม (owner/moderator)
- [ ] จัดการสมาชิก: เลื่อนตำแหน่งเป็น moderator, ลบสมาชิกออก, แบนสมาชิก
- [ ] ตั้งกฎ Work Space (rules text)
- [ ] ค้นหา Work Space
- [ ] รายการ Work Space ที่เข้าร่วมอยู่ / แนะนำ Work Space

### 3.4 Post
- [ ] สร้างโพสภายใน Work Space (ข้อความ + แนบรูป/วิดีโอ)
- [ ] แก้ไขโพส (แสดง "แก้ไขล่าสุดเมื่อ")
- [ ] ลบโพส (เจ้าของโพส หรือ moderator/owner ของ Work Space)
- [ ] ปักหมุดโพส (Pin) — เฉพาะ moderator/owner
- [ ] Reaction บนโพส (อย่างน้อย Like ก่อน ขยายเป็น multi-reaction ทีหลัง)
- [ ] แชร์โพส (Repost ไปยัง Work Space อื่น หรือ feed ตัวเอง) — Phase 2
- [ ] Mention ผู้ใช้ในโพส (@username) พร้อมแจ้งเตือน

### 3.5 Comment
- [ ] คอมเมนต์ใต้โพส
- [ ] ตอบกลับคอมเมนต์ (nested reply)
- [ ] แก้ไข/ลบคอมเมนต์ (เจ้าของ หรือ moderator/owner)
- [ ] Like คอมเมนต์
- [ ] Mention ผู้ใช้ในคอมเมนต์

### 3.6 Feed & Discovery
- [ ] Feed หลัก: รวมโพสจาก Work Space ที่เข้าร่วม + คนที่ follow
- [ ] หน้า Explore: Work Space แนะนำ, โพสยอดนิยม
- [ ] Search: ค้นหา Work Space, User, Post (keyword)

### 3.7 Notification
- [ ] แจ้งเตือนเมื่อมีคน Like โพส/คอมเมนต์
- [ ] แจ้งเตือนเมื่อมีคนคอมเมนต์/ตอบกลับ
- [ ] แจ้งเตือนเมื่อถูก Mention
- [ ] แจ้งเตือนเมื่อมีคำขอเข้าร่วม Work Space (สำหรับ owner/moderator)
- [ ] แจ้งเตือนเมื่อคำขอเข้าร่วมได้รับการอนุมัติ
- [ ] แจ้งเตือนเมื่อมีคน follow
- [ ] Mark as read / read all

### 3.8 Moderation & Admin
- [ ] รายงานโพส/คอมเมนต์/ผู้ใช้ (Report)
- [ ] Admin Dashboard: ดูรายการ report, อนุมัติ/ปิดเรื่อง
- [ ] Admin: ระงับ (suspend) ผู้ใช้
- [ ] Admin: ลบ Work Space / โพส ที่ผิดกฎ
- [ ] Admin: จัดการรายชื่อผู้ใช้ทั้งหมด, สถิติระบบเบื้องต้น

### 3.9 Non-functional
- [ ] Responsive (mobile-first)
- [ ] SEO พื้นฐานสำหรับหน้า public (Work Space, Profile)
- [ ] Rate limiting บน API ที่เขียนข้อมูล (ป้องกัน spam post/comment)
- [ ] Image optimization (Next.js `<Image>` + Supabase transform)

---

## 4. Database Schema (Drizzle ORM — Postgres)

> ตาราง `profiles` ผูกกับ `auth.users` ของ Supabase Auth ผ่าน `auth_user_id` (1:1) ต้องสร้าง Postgres trigger หรือ Supabase Edge Function ให้ insert แถวใหม่ใน `profiles` อัตโนมัติทุกครั้งที่มี user สมัครใหม่

```typescript
// db/schema.ts
import {
  pgTable, uuid, text, varchar, boolean, timestamp, pgEnum, uniqueIndex, index
} from "drizzle-orm/pg-core";

export const visibilityEnum = pgEnum("visibility", ["public", "private"]);
export const memberRoleEnum = pgEnum("member_role", ["owner", "moderator", "member"]);
export const memberStatusEnum = pgEnum("member_status", ["active", "pending", "banned"]);
export const reportStatusEnum = pgEnum("report_status", ["open", "resolved", "dismissed"]);
export const reportTargetEnum = pgEnum("report_target_type", ["post", "comment", "user", "workspace"]);
export const notificationTypeEnum = pgEnum("notification_type", [
  "like_post", "like_comment", "comment", "reply", "mention",
  "follow", "join_request", "join_approved"
]);

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  authUserId: uuid("auth_user_id").notNull().unique(), // references auth.users.id
  username: varchar("username", { length: 30 }).notNull().unique(),
  displayName: varchar("display_name", { length: 60 }).notNull(),
  avatarUrl: text("avatar_url"),
  coverUrl: text("cover_url"),
  bio: text("bio"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const workspaces = pgTable("workspaces", {
  id: uuid("id").defaultRandom().primaryKey(),
  ownerId: uuid("owner_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 100 }).notNull(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  description: text("description"),
  coverUrl: text("cover_url"),
  rules: text("rules"),
  visibility: visibilityEnum("visibility").default("public").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  slugIdx: uniqueIndex("workspaces_slug_idx").on(t.slug),
}));

export const workspaceMembers = pgTable("workspace_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  profileId: uuid("profile_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  role: memberRoleEnum("role").default("member").notNull(),
  status: memberStatusEnum("status").default("active").notNull(),
  joinedAt: timestamp("joined_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  uniqueMember: uniqueIndex("workspace_member_unique").on(t.workspaceId, t.profileId),
  workspaceIdx: index("workspace_members_workspace_idx").on(t.workspaceId),
}));

export const posts = pgTable("posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspaces.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  mediaUrl: text("media_url"),
  isPinned: boolean("is_pinned").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  workspaceIdx: index("posts_workspace_idx").on(t.workspaceId),
}));

export const comments = pgTable("comments", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  authorId: uuid("author_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  parentCommentId: uuid("parent_comment_id"), // self-reference, FK added via migration
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  postIdx: index("comments_post_idx").on(t.postId),
}));

export const postLikes = pgTable("post_likes", {
  id: uuid("id").defaultRandom().primaryKey(),
  postId: uuid("post_id").notNull().references(() => posts.id, { onDelete: "cascade" }),
  profileId: uuid("profile_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  uniqueLike: uniqueIndex("post_like_unique").on(t.postId, t.profileId),
}));

export const commentLikes = pgTable("comment_likes", {
  id: uuid("id").defaultRandom().primaryKey(),
  commentId: uuid("comment_id").notNull().references(() => comments.id, { onDelete: "cascade" }),
  profileId: uuid("profile_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  uniqueLike: uniqueIndex("comment_like_unique").on(t.commentId, t.profileId),
}));

export const follows = pgTable("follows", {
  id: uuid("id").defaultRandom().primaryKey(),
  followerId: uuid("follower_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  followingId: uuid("following_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  uniqueFollow: uniqueIndex("follow_unique").on(t.followerId, t.followingId),
}));

export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  recipientId: uuid("recipient_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  actorId: uuid("actor_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  type: notificationTypeEnum("type").notNull(),
  targetType: varchar("target_type", { length: 20 }), // "post" | "comment" | "workspace"
  targetId: uuid("target_id"),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
}, (t) => ({
  recipientIdx: index("notifications_recipient_idx").on(t.recipientId),
}));

export const reports = pgTable("reports", {
  id: uuid("id").defaultRandom().primaryKey(),
  reporterId: uuid("reporter_id").notNull().references(() => profiles.id, { onDelete: "cascade" }),
  targetType: reportTargetEnum("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  reason: text("reason").notNull(),
  status: reportStatusEnum("status").default("open").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
```

**Constraint สำคัญที่ต้องเพิ่มผ่าน SQL migration เสริม (Drizzle ยังไม่รองรับ self-FK ตรงๆ ใน schema builder):**
```sql
ALTER TABLE comments
  ADD CONSTRAINT comments_parent_fk
  FOREIGN KEY (parent_comment_id) REFERENCES comments(id) ON DELETE CASCADE;
```

---

## 5. Authorization Model (สรุปสิทธิ์)

| Action | Guest | Member (logged in, ไม่ได้ join) | Work Space Member | Moderator | Owner | Admin |
|---|---|---|---|---|---|---|
| ดูโพสใน Public Work Space | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| ดูโพสใน Private Work Space | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| Like / Comment | ❌ | ❌ (ต้อง join ก่อนถ้าเป็น private, public ต้อง login) | ✅ | ✅ | ✅ | ✅ |
| สร้างโพส | ❌ | ❌ | ✅ | ✅ | ✅ | ✅ |
| ลบโพส/คอมเมนต์คนอื่น | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| Pin โพส | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| อนุมัติสมาชิกใหม่ | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| แก้ไขข้อมูล Work Space | ❌ | ❌ | ❌ | ✅ | ✅ | ✅ |
| ลบ Work Space | ❌ | ❌ | ❌ | ❌ | ✅ | ✅ |
| จัดการ Report / Suspend user | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

> กติกาที่ระบุไว้ตอนแรก: **การ Like/Comment ต้อง login เสมอ** ไม่ว่าจะเป็น public หรือ private work space — การดูเนื้อหาเท่านั้นที่แยกสิทธิ์ตาม visibility

---

## 6. System Architecture

```
Client (Next.js App Router, React Server Components)
   │
   ├─ Server Actions / Route Handlers (app/api/*)
   │     │
   │     ├─ Auth check → Supabase Auth (session via cookies)
   │     ├─ Authorization check → workspace_members role/status lookup
   │     └─ Data access → Drizzle ORM → Supabase Postgres
   │
   ├─ Supabase Storage (upload avatar/cover/post media ผ่าน signed URL)
   │
   └─ Supabase Realtime (Phase 2: live comment count, notification badge)

Deployment: Vercel (Next.js app) + Supabase (DB/Auth/Storage) — แยก infra กันชัดเจน ไม่ผูกกับ Cloudflare
```

**แนวทางการเขียนโค้ด**
- ใช้ Server Actions เป็นหลักสำหรับ mutation (create post, like, comment, join workspace) เพื่อลด client-side API layer
- ใช้ Route Handlers (`app/api/*`) เฉพาะกรณีที่ต้องเรียกจาก client-side fetch จริงๆ (เช่น infinite scroll pagination, webhook)
- Authorization logic รวมไว้ที่ layer เดียว (`lib/auth/permissions.ts`) ไม่กระจายเช็คสิทธิ์ซ้ำในหลายที่
- ทุก mutation ต้อง validate ด้วย Zod schema ก่อนเข้าถึง DB

---

## 7. โครงสร้างโฟลเดอร์ที่แนะนำ

```
app/
  (auth)/
    login/
    register/
    reset-password/
  (main)/
    feed/
    explore/
    search/
    w/[slug]/              # Work Space detail
      settings/
      members/
    u/[username]/          # Public profile
    notifications/
  (admin)/
    dashboard/
    reports/
    users/
  api/
    upload/
    webhooks/
db/
  schema.ts
  index.ts                 # Drizzle client init
lib/
  auth/
    permissions.ts
    session.ts
  validations/             # Zod schemas
  supabase/
    client.ts
    server.ts
components/
  post/
  comment/
  workspace/
  profile/
  notification/
```

---

## 8. Phase การพัฒนา (แนะนำ)

**Phase 1 — Core Foundation**
- Auth (สมัคร/login/logout, สร้าง profile อัตโนมัติ)
- CRUD Work Space (public เท่านั้นก่อน)
- CRUD Post + Comment (ไม่ nested reply ก่อน)
- Like บนโพส

**Phase 2 — Community Features**
- Private Work Space + join request/approve flow
- Nested comment reply
- Comment like
- Follow user
- Feed รวม (workspace ที่ join + คน follow)

**Phase 3 — Engagement & Notification**
- Notification system ครบทุก type
- Mention (@username)
- Search (workspace/user/post)
- Explore page

**Phase 4 — Moderation & Admin**
- Report system
- Admin dashboard (จัดการ report, suspend user, ลบเนื้อหา)
- Rate limiting

**Phase 5 — Polish**
- Realtime notification/comment
- Image optimization, SEO
- Repost/Share

---

## 9. Coding Conventions

- TypeScript strict mode เปิดเสมอ
- ตั้งชื่อไฟล์ component แบบ PascalCase, ไฟล์ util/lib แบบ camelCase
- ทุก Server Action ต้อง return type ที่ชัดเจน `{ success: boolean; data?; error? }`
- ห้าม query DB ตรงจาก component — ต้องผ่าน `lib/data/*` layer เสมอ
- Commit message ภาษาอังกฤษ, รูปแบบ `feat:`, `fix:`, `refactor:`, `chore:`
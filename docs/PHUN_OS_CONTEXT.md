[PHUN_OS_CONTEXT.md](https://github.com/user-attachments/files/36480956/PHUN_OS_CONTEXT.md)
# PHUN OS — Project Context

> ไฟล์นี้คือ "ความจริงล่าสุด" ของโปรเจกต์ ใช้เป็น Project Knowledge และเก็บไว้ใน repo (`/docs/PHUN_OS_CONTEXT.md`)
> อัปเดตทุกครั้งที่จบ Milestone หรือมีการตัดสินใจสำคัญ

อัปเดตล่าสุด: 17 ธ.ค. 2026

---

## 1. PHUN OS คืออะไร

ระบบจัดการงานส่วนตัว (Personal Operations System) สำหรับผู้ใช้คนเดียว

- **ไม่ใช่ ERP** และไม่ใช่ระบบสำหรับทีม
- **เป้าหมาย:** ลดภาระงาน และปกป้องเวลาพัก ไม่ใช่เพิ่มกำลังการผลิต
- **หลักคิด:** ทำเล็ก ทำเสร็จ ใช้ได้จริง ค่อยขยาย

## 2. ขอบเขตงานที่ดูแล (Workspaces)

| Workspace | บทบาท | หมายเหตุ |
|---|---|---|
| We Are Young | ผู้จัดการ back-office | |
| Canneticz Asia | ที่ปรึกษา / กึ่งผู้จัดการฟาร์ม | มี web app ของบริษัทอยู่แล้ว (แยกบัญชี) |
| Airbnb | Co-host | Phloenchit, Huai Khwang, Navanakorn; Asoke วางแผนเปิด ม.ค. 2027 |
| บ้านเช่า 19 หลัง | ประสานงานเช่า (เริ่ม 2027) | เจ้าของมี web app ของตัวเองอยู่แล้ว |

**สมมติฐานสำคัญ:** ทุก Workspace อาจมีการถือ Petty Cash; ฝั่ง Airbnb ถือ Petty Cash ทุกทรัพย์แน่นอน

## 3. Tech Stack (ตัดสินใจแล้ว)

- **Frontend:** React + Vite (static build)
- **Backend/DB:** Supabase (Postgres, Auth, Storage, Edge Functions) — free tier
- **Hosting:** Cloudflare (Workers static assets)
- **แผนต่อไป:** PWA, Google Calendar API → Apple Calendar บน iPhone, PDF จาก template ในโค้ด
- **ยังไม่ใช้:** AI API (ไว้ทีหลัง)
- **งบ:** 0 บาท/เดือน ใช้ free tier ก่อน

## 4. บัญชีและโครงสร้างพื้นฐาน

- PHUN OS ใช้ **อีเมลและบัญชีแยกของตัวเอง** (Claude / Supabase / GitHub / Cloudflare) ไม่ปนกับโปรเจกต์บริษัทอื่น
- GitHub repo: `phunyapakl/phun-os` (ตอนนี้ **public ชั่วคราว** → ตั้งเป็น private เมื่อ setup เสร็จ)
- Supabase project: `phun-os` (region Singapore)
- Deploy: `phun-os.phunyapa-kl.workers.dev`
- ⚠️ ระวัง Supabase plugin ใน Claude อาจชี้ไปบัญชีของบริษัทอื่น — ตรวจ project ทุกครั้งก่อนรัน SQL/migration

## 5. สถานะ Milestone

- [x] **M0** — สร้างบัญชี/repo/Supabase, deploy Hello World บน Cloudflare
- [x] **Schema v1** — ตาราง `workspaces`, `places`, `tasks`, `plan_blocks`, `day_settings` (เปิด RLS ทุกตาราง)
- [x] สร้าง login user, seed 4 workspaces และบ้านเช่า 19 หลัง (ใน places)
- [x] **M1-1** — หน้า Login (Supabase Auth) ใช้งานได้บน Cloudflare
- [x] **M1-2** — รายการ Task: แสดงรายการ, เพิ่มงาน (ชื่อ + Workspace), ติ๊กเสร็จ/ยกเลิกติ๊ก (`src/Tasks.jsx`, ต่อใน `src/App.jsx`)
- [x] **M1-3** — แก้ชื่องาน (✎) และลบงาน (🗑 พร้อมยืนยัน) ใน `src/Tasks.jsx`; "ลบ" = soft delete (status = `cancelled`) ไม่มีการแก้ schema ทดสอบบน Cloudflare ผ่าน
- [x] **M1-4 (ถัดไป):** ยังไม่เลือก (ตัวเลือก: กำหนดวัน due date, Workload planner)
- [x] **M1-5** — ใน `src/Tasks.jsx`: แก้วันที่กำหนดส่งของงานที่มีอยู่ได้ในโหมดแก้ไข (✎ แก้ชื่อ+วันที่พร้อมกัน, ลบวันที่ได้) และเพิ่มตัวกรองรายการงานตาม Workspace (รีเซ็ตเป็น "ทุก Workspace" เมื่อ refresh) ไม่แก้ schema ทดสอบบน Cloudflare ผ่าน
- [x] **M1-6** — ใน `src/Tasks.jsx`: ย้ายงานไป Workspace อื่นได้ในโหมดแก้ไข (✎ แก้ชื่อ+วันที่+Workspace พร้อมกัน) และตั้ง GitHub repo เป็น private แล้ว (deploy บน Cloudflare ยังทำงานปกติ) ไม่แก้ schema ทดสอบผ่าน
- [ ] **M2 (ถัดไป):** Workload planner เริ่มเป็นขั้นย่อย (เช่น day_settings ก่อน แล้วค่อย plan_blocks)
- [ ] Workload planner (วางแผนรายวัน/สัปดาห์)
- [ ] Calendar sync
- [ ] PWA

### นอกขอบเขต v1 (ทำทีหลัง)

- ค่าใช้จ่าย / Petty Cash
- เอกสาร / PDF
- AI features

## 6. ข้อมูลเตรียมไว้สำหรับ Phase Petty Cash (ยังไม่ลงมือ)

ปัจจุบันทำปลายเดือนใน Google Sheet 3 แท็บ: รายการค่าใช้จ่าย Petty Cash รายเดือน, การปันผลรายเดือน, กองทุนกลางสำรอง

กติกาการแบ่ง Airbnb (ตามชีต พ.ย. 2026):

- กำไรสุทธิหลังหักค่าใช้จ่าย → **15%** ให้ co-host (หารกัน 2 คน) และที่เหลือให้นักลงทุน (หาร 3)
- เงินเติม Petty Cash แบ่งตามสัดส่วน 85/15 เหมือนกัน
- บางเดือนกันเงินเข้ากองทุนกลางสำรองก่อน

เป้าหมาย: ให้ระบบช่วย **แจงรายจ่าย** และ **คำนวณปันผล** ปลายเดือนได้ง่ายขึ้น

## 7. หลักการออกแบบ

1. **เล็กก่อน** — แตก Milestone เล็ก ๆ ให้จบได้ในโควตา Claude Free
2. **ข้อมูลแยกตาม Workspace** — แยกต่อธุรกิจ/สถานที่ได้ชัดเจน
3. **RLS ทุกตาราง** — ไม่มีข้อยกเว้น
4. **ไม่ over-engineer** — ผู้ใช้คนเดียว ไม่ต้องมี feature ระดับองค์กร
5. **Free tier ก่อน** — ถ้าต้องจ่ายเงิน ต้องบอกก่อนตัดสินใจ

## 8. วิธีทำงานร่วมกัน

- ผู้ใช้เขียนโค้ดเองไม่ได้ แต่ทำตามขั้นตอนได้ → ต้องบอกว่า **คลิกอะไร / ควรเห็นอะไร / ถ้าเห็นอย่างอื่นให้ทำอย่างไร**
- SQL: อธิบายเป็นภาษาคนก่อนรัน แล้ววางใน Supabase SQL Editor
- **ห้ามวาง secret/key ในแชท** (service role key, password, token) — ใช้ environment variable
- ขอรีวิวตรง ๆ เรื่อง over-engineering, ค่าใช้จ่าย, สถาปัตยกรรม ก่อนเริ่มเขียนโค้ดใหญ่

## 9. Decision Log

| วันที่ | การตัดสินใจ | เหตุผล |
|---|---|---|
| ธ.ค. 2026 | ใช้ Cloudflare แทน Vercel | กังวลเรื่อง Vercel Hobby ห้ามใช้เชิงพาณิชย์ |
| ธ.ค. 2026 | Schema v1 = tasks + planner เท่านั้น | เริ่มเล็ก ลดความเสี่ยง |
| ธ.ค. 2026 | ไม่ใช้ AI API ในช่วงแรก | คุมค่าใช้จ่ายให้เป็น 0 |
| ธ.ค. 2026 | Login แบบอีเมล+รหัสผ่าน ไม่เปิดสมัครเอง | ผู้ใช้คนเดียว สร้าง user ใน Supabase เอง |
| ธ.ค. 2026 | M1-2 ใช้ฟิลด์ title + workspace_id + status เท่านั้น งานเสร็จ = status 'done' | ทำเล็ก ไม่ต้องแก้ schema; ฟิลด์อื่นของ tasks เก็บไว้ใช้ใน Milestone หลัง |
| ธ.ค. 2026 | "ลบงาน" ใช้ soft delete (status = cancelled) แทนลบจริง | ไม่ต้องเพิ่ม RLS policy ลบ ลดความเสี่ยงข้อมูลหาย กู้คืนได้ |
| ธ.ค. 2026 | M1-6 ทำย้าย Workspace + ตั้ง repo เป็น private | หน้า Task ใช้งานได้ครบแล้ว ไม่จำเป็นต้องเปิดโค้ดสาธารณะ; การย้าย Workspace แก้ในโหมดแก้ไขเดิม ไม่เพิ่มหน้าใหม่ |

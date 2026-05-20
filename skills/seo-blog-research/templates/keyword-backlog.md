# Keyword Backlog

แหล่งรวม keyword/หัวข้อทุกตัวที่ research เจอ (เลือกแล้ว + ยังไม่เลือก) — backlog กลางของ pipeline
- `seo-blog-research` **append** ทุกหัวข้อที่เจอ (ไม่ใช่แค่ที่เลือก)
- `seo-blog-plan` หยิบจากที่ `status: backlog` ไปจัดปฏิทิน แล้วมาร์ค `planned`
- `seo-blog-publisher` (option) มาร์ค `done` เมื่อ publish แล้ว
- status: `backlog` (ยังไม่ทำ) · `planned` (ลง plan แล้ว) · `done` (publish แล้ว) · `skip` (ตัดทิ้ง)

| status | keyword | intent | volume | category | pillar | stage | cta_type | source | added | note |
|---|---|---|---|---|---|---|---|---|---|---|
| backlog | seo สำหรับ sme | informational | 1300 | SEO | /services/seo | tofu | next_article | dataforseo | 2026-05-17 | ตัวอย่าง |

## stage (buyer journey)
- `tofu` — รู้จักปัญหา ("คืออะไร", "ทำงานยังไง")
- `mofu` — ประเมินทางเลือก ("vs", "เลือกอันไหน", "ทำเอง vs จ้าง")
- `bofu` — ตัดสินใจซื้อ ("ราคา", "คุ้มไหม", "review")
- `implementation` — ลงมือทำ ("ตัวอย่าง", "template", "checklist")
- `shareable` — สร้าง brand awareness/viral

## cta_type
- `next_article` — ลิงก์ไปบทความ MOFU ใน cluster เดียวกัน (default ของ tofu)
- `lead_magnet` — checklist/template ดาวน์โหลด (default ของ implementation)
- `soft_contact` — แตะ contact form (default ของ mofu)
- `quote_request` — ขอใบเสนอราคา + LINE/phone (default ของ bofu)

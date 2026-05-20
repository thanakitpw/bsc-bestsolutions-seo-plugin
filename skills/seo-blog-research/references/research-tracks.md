# research tracks + research file format

## 3 tracks
- **A keyword** — DataForSEO keyword_ideas(seed) + search_volume; seed = pillar/หมวด/บริการ
- **B SERP/PAA** — serp(keyword): organic top 10 (ใครครอง), people_also_ask (intent จริง)
- **C gap** — PAA/competitor ที่ corpus ยังไม่ครอบ = โอกาส

## stage modifiers (ใช้ขยาย keyword + tag)
- **TOFU**: "คืออะไร", "ทำงานยังไง", "ทำไม", "ข้อดี", "พื้นฐาน"
- **MOFU**: "vs", "เปรียบเทียบ", "เลือกอันไหน", "ทำเอง vs จ้าง", "ดีไหม"
- **BOFU**: "ราคา", "ค่าจ้าง", "คุ้มไหม", "review", "เอเจนซี่ไหนดี"
- **Implementation**: "ตัวอย่าง", "template", "checklist", "วิธีทำ step-by-step"
- **Shareable**: insight/data/trend/case-study viral

## industry expansion template
"[service] for [industry]" → expand 5-10 topic อัตโนมัติ
ตัวอย่าง: automation for `ร้านอาหาร / คลินิก / e-commerce / โรงเรียน / บัญชี / โรงงาน`

## research file: `research/<date>-<slug>.md`
```md
---
date: 2026-05-16
chosen_slug: seo-สำหรับ-sme
keyword: "seo สำหรับ sme"
volume: 1300            # N/A ถ้า degrade
intent: informational
category: "SEO"          # ต้องอยู่ใน whitelist
pillar: "/services/seo"  # internal-link target
stage: tofu              # tofu | mofu | bofu | implementation | shareable
cta_type: next_article   # next_article | lead_magnet | soft_contact | quote_request
---
## angle
...
## PAA ที่ต้องตอบ
- ...
## คู่แข่งที่ครอง SERP
- ...
## ทำไมไม่ชนของเดิม
- ...
```

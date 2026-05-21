# Workflow — bsc-bestsolutions-seo

> วิธีใช้ plugin นี้สำหรับเว็บ **bestsolutionscorp.com** แบบเข้าใจง่าย
> Pipeline แบ่งเป็น 3 ก้อน: **เตรียม → เขียน → ดูแล**

---

## ภาพรวม 1 รอบ (จาก idea → publish)

```
ตรวจเว็บ          หา topic            วาง plan            เขียน              เตรียมรูป         วางรูปเอง        publish          แชร์ FB
audit  ─────▶  research  ─────▶  plan  ─────▶  writer  ─────▶  image-prompt  ─────▶  (manual)  ─────▶  publisher  ─────▶  fb-post
                                                                                                                                │
                                                                                                                                ▼
                                                                                                                          กลับไป audit
```

ทุก skill เรียกด้วย "ภาษาธรรมชาติ" ไม่ต้องจำชื่อ skill (ดูตัวอย่างคำสั่งในแต่ละ step ด้านล่าง)

---

## ก้อนที่ 1 — เตรียม (ทำครั้งแรก/ครั้งคราว)

### Step 1: ตรวจเว็บก่อนเริ่ม
**คำสั่งบอก:** "ตรวจเว็บก่อนเขียน" หรือ "audit blog"
**ทำอะไร:**
- เช็คว่าหน้า pillar (`/services/automation`, `/services/seo` ฯลฯ) เปิดได้ไหม
- เช็ค robots.txt, sitemap.xml, JSON-LD Article
- เช็ค Core Web Vitals (PSI)
- เช็คบทความเก่าใน DB: ขาด stage ไหน? มี link กลับ pillar พอไหม?

**ได้อะไร:** ไฟล์ `audit/<วันที่>-audit.md` แบ่ง P0 (ต้องแก้ก่อน) / P1 (ควรแก้) / P2 (เฝ้าดู)

**เมื่อไหร่ทำ:** เริ่ม cycle ใหม่ทุกครั้ง, หลังมีการเปลี่ยนแปลงใหญ่ในเว็บ

---

## ก้อนที่ 2 — เขียน (ทำซ้ำทุกบทความ)

### Step 2: หา topic
**คำสั่งบอก:** "หาเรื่องเขียน blog" หรือ "research seo topic"
**ทำอะไร:**
- ถามก่อน: "หากี่ keyword?" (5/10/20)
- ดึง keyword จาก DataForSEO + SERP/PAA + competitor gap
- เช็คว่าชนของเดิมหรือเปล่า (cannibalization)
- **tag stage ให้ทุก topic**: tofu/mofu/bofu/implementation/shareable
- เสนอ topic 5–10 ตัว → คุณเลือก

**ได้อะไร:** `research/<วันที่>-<slug>.md` (ของที่เลือก) + `research/_backlog.md` (ทุกตัวที่เจอ)

**Stage แปลว่าอะไร** (ง่ายๆ + ความยาวบทความที่เหมาะสม จาก SEO data 2026):

| Stage | ตัวอย่างหัวข้อ | คำที่ควรเขียน |
|---|---|---|
| **TOFU** | "X คืออะไร" | 1,400–2,200 |
| **MOFU** | "X vs Y" | 1,500–2,400 |
| **BOFU** | "X ราคา", "X review" | 800–1,600 (สั้นได้ — คน intent สูง) |
| **Implementation** | "X template", "วิธีทำ" | 1,800–2,800 |
| **Shareable** | insight/data viral | 600–1,400 |

gate จะ error ถ้าน้อยกว่า min, warn ถ้าเกิน max

### Step 3: วาง plan รายเดือน
**คำสั่งบอก:** "วาง plan blog เดือนนี้"
**ทำอะไร:**
- ถามก่อน: "เดือนนี้กี่บทความ?"
- หยิบ topic จาก backlog → จัดลง slot รายวัน/รายสัปดาห์
- **เช็ค funnel mix**: ถ้าเดือนนี้มีแต่ TOFU 80% / BOFU 0% → warn + แนะนำสลับ
- เป้า: tofu 20% / mofu 20% / bofu 23% / impl 33% / share 3%

**ได้อะไร:** `plans/<YYYY-MM>-plan.md` พร้อม column stage/cta ทุก slot

### Step 4: เขียน
**คำสั่งบอก:** "เขียนบทความ blog"
**🆕 Auto-pick (funnel-aware):** Claude จะดูว่า corpus ขาด stage ไหนมากสุด → เสนอ candidate 3 ตัวจาก backlog ตาม priority (pillar match → planned → volume สูง) → ถามคุณยืนยัน

**ทำอะไร:**
- โหลด voice + style-notes
- เขียนตามมาตรฐาน SEO ไทย (H1 1 ตัว, ≥600 คำ, bullet, internal link, FAQ)
- **บังคับ link ไป `/services/automation` อย่างน้อย 1 จุด**
- ใส่ CTA block ปลายบทตาม stage (TOFU="อ่านต่อ" / BOFU="ขอใบเสนอราคา" ฯลฯ)
- รัน gate `--warn` — มี warn ก็แก้จนคลีน

**ได้อะไร:** `articles/<NN>-<slug>/<NN>-<slug>.md` (ยังไม่ publish)

### Step 5: คิด prompt รูป
**คำสั่งบอก:** "ทำ prompt รูปบทความ"
**ทำอะไร:** สร้าง prompts สำหรับ cover, OG, in-article + alt ไทย → `prompts.md` ในโฟลเดอร์บทความ

### Step 6: ใส่รูปเอง (manual)
- เอา prompt ไปสร้างรูปด้วย AI tool ที่ถนัด (Midjourney, ChatGPT, ฯลฯ)
- save เป็น `cover.png`, `og.png`, `01.png`, `02.png` ในโฟลเดอร์บทความ

### Step 7: Publish
**คำสั่งบอก:** "publish บทความ <slug>"
**ทำอะไร:**
- รัน gate **block mode** (เข้มกว่า writer)
- upload รูปขึ้น Supabase Storage (แปลง webp อัตโนมัติ)
- upsert row ลงตาราง `articles` (ถ้า slug มีแล้ว = update)
- **ทดสอบ `--dry-run` ก่อนทุกครั้ง** ที่ทำจริง

### Step 8: แชร์ Facebook
**คำสั่งบอก:** "เขียนโพสต์ facebook" หรือ "fb post"
**ทำอะไร:** เขียน caption teaser + ลิงก์ + hashtags → `fb.md` ในโฟลเดอร์บทความ

---

## ก้อนที่ 3 — ดูแล (ทำเป็นรอบ)

### Refresh บทความเก่า
**คำสั่งบอก:** "refresh CTA บทความเก่า"
**ทำอะไร:**
- หาบทความที่ยังไม่มี `funnel_stage` หรือไม่มี link กลับ pillar
- แสดง list → คุณเลือกตัวที่จะ refresh
- ถาม stage ของแต่ละตัว → preview diff → confirm → แก้ frontmatter + CTA block (**ไม่แตะ body หลัก**)
- ส่งต่อ publisher ทีละตัว

**เมื่อไหร่ทำ:** หลัง audit รายงานว่า funnel mix เพี้ยน หรือ inbound pillar link น้อย

---

## คำสั่งทั้งหมดในที่เดียว

| อยากทำอะไร | บอก Claude ว่า |
|---|---|
| ตรวจเว็บก่อน | "ตรวจเว็บก่อนเขียน" |
| หา topic | "หาเรื่องเขียน blog" |
| วาง plan | "วาง plan blog เดือนนี้" |
| เขียน | "เขียนบทความ blog" |
| prompt รูป | "ทำ prompt รูปบทความ" |
| publish | "publish บทความ" |
| โพสต์ FB | "เขียนโพสต์ facebook" |
| Refresh เก่า | "refresh CTA บทความเก่า" |

---

## กฎสำคัญที่ห้ามลืม

1. **`.env` ห้าม commit** — มี service-role key ของ Supabase อยู่ในนั้น
2. **publish ทดสอบ `--dry-run` ก่อนเสมอ** ถ้าทดลอง ใช้ slug ขึ้นต้น `__test-`
3. **บทความทุกตัวต้องมี link กลับ `/services/automation`** — เพื่อ push authority ไป pillar หลัก
4. **stage มาจากคน เลือกเอง ไม่เดา** — Claude ถามทุกครั้ง
5. **Refresh ไม่แตะ body หลัก** — แค่ frontmatter + CTA block ปลายบท

---

## 🆕 Notion sync

ทุก state ใน pipeline → sync ขึ้น Notion "SEO Blog" database อัตโนมัติ (mode = `ask` ถามทุกครั้ง, `always` = ทำเอง, `never` = ปิด)

| Skill จบ | → Notion Status |
|---|---|
| research | Backlog |
| plan | Planned |
| writer | Writing |
| image-prompt | Image Prompt |
| (ใส่ไฟล์รูปครบ) | Ready |
| publisher | Published + URL + Publish Date |
| skipped จาก research | Skip |

### คำสั่งที่ใช้บ่อย
```
sync notion                                    # push ทั้งหมด
เปลี่ยน status <slug> เป็น Published          # update รายตัว
เพิ่ม note ใน <slug>: ต้องแก้ headline         # comment
```

🔗 [Content Calendar — SEO Blog](https://www.notion.so/bestsolutions/Content-Calendar-5df2d251f90d4100bc787a44659006f6)

---

## 🆕 Tracking log

ทุก keyword ที่ผ่าน pipeline → log ลง `tracking/keywords.jsonl` อัตโนมัติ (append-only):

| Event | เกิดเมื่อ |
|---|---|
| `research` | research skill เจอ keyword (รวมที่ไม่ได้เลือก) |
| `planned` | plan skill ลง slot |
| `published` | publisher upsert สำเร็จ |
| `skipped` | ผู้ใช้ปัดทิ้ง |

### ดู stats
```
node shared/scripts/lib/tracking.mjs --stats          # นับสถานะปัจจุบัน
node shared/scripts/lib/tracking.mjs --tail 20        # 20 event ล่าสุด
```

อนาคต: แอพ rank-tracker จะอ่านไฟล์นี้ → เช็คอันดับ Google ทุกสัปดาห์

---

## เป้าหมายระยะยาว

- บทความใหม่ทุกตัวมี funnel stage ชัดเจน
- corpus กระจาย TOFU/MOFU/BOFU/Impl ตามสัดส่วน (ไม่ใช่ TOFU ล้วน)
- ทุกบทความ feed authority กลับ `/services/automation`
- มี content map ที่นำคนจาก "รู้จักปัญหา" → "ขอใบเสนอราคา" ได้

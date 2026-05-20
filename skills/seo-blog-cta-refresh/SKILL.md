---
name: seo-blog-cta-refresh
description: อัปเดตบทความเก่าให้ตรง funnel standard ใหม่ — เติม funnel_stage/cta_type/pillar_primary ใน frontmatter, replace CTA block ปลายบทตาม stage, เพิ่ม internal link ไป primary_pillar ถ้ายังไม่มี. ทำผ่าน writer flow (Edit + gate --warn) แล้ว publisher แยกขั้นตอน. Trigger "refresh CTA", "อัปเดตลิงก์บทความเก่า", "backfill stage บทความเก่า", "refresh บทความเก่า". ห้ามใช้เขียนบทความใหม่ — ใช้ seo-blog-writer; ห้ามใช้ publish — ใช้ seo-blog-publisher.
---

# seo-blog-cta-refresh

## Purpose
- backfill `funnel_stage` / `cta_type` / `pillar_primary` ให้บทความเก่า
- replace CTA block ปลายบทให้ตรง stage (อ้าง `seo-blog-writer/references/cta-blocks.md`)
- เพิ่ม internal link ไป `config.internal_links.primary_pillar` ถ้ายังไม่มี
- ❌ ไม่ publish (publisher แยก) ❌ ไม่เปลี่ยน body หลัก ❌ ไม่เขียนบทความใหม่

## Prerequisite
- `seo-blog.config.yaml` valid + มี `funnel` + `internal_links.primary_pillar`
- มีโฟลเดอร์ `articles/<NN>-<slug>/<NN>-<slug>.md` ของบทความที่จะ refresh

## Working Principles
- **Capability banner** ก่อนเริ่ม
- 🔒 **เลือกบทความผ่าน AskUserQuestion** ก่อนเสมอ (single/multi-select) — ห้ามไล่แก้ทุกตัวเงียบ
- 🔒 **stage มาจากผู้ใช้** — AskUserQuestion ถามให้เลือก tofu/mofu/bofu/implementation/shareable (อย่าเดา); cta_type default = `config.cta.defaults[stage]` (override ได้)
- ทำ "diff preview" ก่อนแก้จริง — แสดงให้ผู้ใช้เห็นว่าเพิ่ม/แก้อะไร แล้วถามยืนยัน
- แก้ผ่าน Edit tool เท่านั้น — frontmatter merge, CTA block replace, append pillar link
- หลังแก้ทุกบทความ → รัน gate `--warn` ทีละไฟล์
- ❌ **ไม่แตะ** เนื้อหา body หลัก (H1/H2/ย่อหน้า/รูป/PAA) — refresh = CTA + link + frontmatter เท่านั้น
- ถ้า body ไม่มีย่อหน้า "สรุป" ปิดท้าย → ใส่ CTA block ต่อท้ายไฟล์ (ไม่แทรกกลาง)

## Workflow
1. **Banner**
2. **List candidates**: scan `articles/<NN>-<slug>/<NN>-<slug>.md` → frontmatter ตัวไหนยังไม่มี `funnel_stage` หรือ `cta_type` หรือ body ไม่มี link ไป `primary_pillar` → flag = refresh candidate
3. **AskUserQuestion เลือก**: แสดง candidate list (slug + missing fields) → ผู้ใช้เลือก 1+ ตัว (multi-select)
4. **ต่อบทความที่เลือก** ทำ Step 5–9:
5. **AskUserQuestion stage**: "บทความ <slug> ควรเป็น stage ไหน?" (tofu/mofu/bofu/implementation/shareable) → ผู้ใช้เลือก
6. **กำหนด cta_type**: default = `config.cta.defaults[stage]` (ถาม override สั้นๆ ถ้าผู้ใช้อยาก)
7. **Diff preview**: render block ที่จะใส่/แก้:
   - frontmatter: append `funnel_stage`, `cta_type`, `pillar_primary: <config.internal_links.primary_pillar>`
   - CTA block: หาช่วงระหว่าง `## สรุป` (หรือ heading สุดท้าย) ถึง EOF → replace ด้วย block จาก `references/cta-blocks.md` (เลือกตาม cta_type) + replace placeholder ด้วย config จริง
   - primary_pillar link: ถ้าใน body ไม่มี link ไป `primary_pillar` เลย → append หรือ ensure ผ่าน CTA block ที่มีอยู่แล้ว
   - แสดง diff สรุปเป็น bullet ให้ผู้ใช้ดู → AskUserQuestion ยืนยัน
8. **Apply**: Edit tool — frontmatter (merge keys ใหม่, ไม่ทับของเดิม), CTA block (replace สรุปท้าย → สรุป + CTA)
9. **gate --warn**: `node ${CLAUDE_PLUGIN_ROOT}/shared/scripts/seo-gate.mjs articles/<NN>-<slug>/<NN>-<slug>.md --warn` → ถ้ามี warning เกี่ยวกับ funnel/pillar = ยังไม่ผ่าน, แสดงให้ผู้ใช้ตัดสินใจ
10. **สรุปท้าย**: list สิ่งที่แก้ + ชี้ `🔜 Next: run seo-blog-publisher` ทีละ slug (ผ่าน publisher ปกติ — gate block จะตรวจอีกรอบ)

## Templates / References
| file | ใช้ที่ |
|---|---|
| `references/diff-format.md` | Step 7 (format diff preview ให้ผู้ใช้ดู) |
| `../seo-blog-writer/references/cta-blocks.md` | Step 7 (CTA block per stage — reuse ของ writer) |

## Scripts
| script | step |
|---|---|
| `lib/env-check.mjs --banner` | 1 |
| `seo-gate.mjs --warn` | 9 |

## Edge Cases
- บทความที่ frontmatter มี `funnel_stage` ครบแล้ว + body มี primary_pillar link แล้ว → ไม่ใช่ candidate (ข้าม)
- ไม่มี `## สรุป` หรือ heading ปิดท้าย → append CTA block ที่ EOF (แจ้งผู้ใช้)
- ผู้ใช้เลือก stage แล้วบอก override cta_type → ใช้ค่า override + warn ถ้าไม่ตรง default
- บทความที่ publish แล้ว (status: published ใน DB) → refresh ได้ แต่ต้องผ่าน publisher อีกครั้ง (upsert by slug = update)

## Usage Example
ผู้ใช้: "refresh CTA บทความเก่า"
→ banner → scan 5 บทความ → 4 ตัว missing funnel_stage → AskUser เลือก 2 ตัว (`fast-wordpress-website-seo`, `what-is-marketing-automation`)
→ stage: `implementation` / `tofu` → cta_type default: `lead_magnet` / `next_article`
→ diff preview (frontmatter + CTA block replace) → ผู้ใช้ confirm → Edit → gate --warn ผ่าน
→ `🔜 Next: run seo-blog-publisher fast-wordpress-website-seo`

# Diff preview format

ก่อน Edit จริงทุกบทความ — แสดงให้ผู้ใช้เห็นชัดๆ ว่าจะเปลี่ยนอะไร เพื่อให้ confirm/แก้ stage ก่อน apply

## รูปแบบสรุป (ให้แสดงเป็น text ปกติ ไม่ใช่ unified diff)

```
📄 articles/04-fast-wordpress-website-seo/04-fast-wordpress-website-seo.md
   stage: implementation  ·  cta_type: lead_magnet  ·  pillar_primary: /services/automation

   Frontmatter เพิ่ม:
     + funnel_stage: "implementation"
     + cta_type: "lead_magnet"
     + pillar_primary: "/services/automation"

   CTA block ปลายบท: REPLACE
     - (เดิม) "## สรุป\n... ติดต่อเราได้ที่..."
     + (ใหม่) block ตาม cta_type=lead_magnet → ดู cta-blocks.md
       • มี link → /services/automation (primary pillar) ✓
       • LINE: @bestsolutionscorp
       • Phone: 095-385-4906

   Internal link ไป primary pillar: ✅ มีอยู่ใน CTA block ใหม่

   Body หลัก (H1/H2/ย่อหน้า/รูป): ไม่แตะ
```

## หลักการสำคัญ
- แสดงเฉพาะส่วนที่เปลี่ยน — ไม่ paste body หลัก
- ✅ / ❌ / ⚠️ ใช้เป็น marker สั้นๆ
- ถ้ามีอะไรเสี่ยง (เช่น body ไม่มี `## สรุป` → append ท้ายไฟล์) → ✋ flag ชัดเจน
- จบด้วยคำถาม AskUserQuestion: "Apply / Skip / แก้ stage ก่อน"

## Apply กับ Skip
- **Apply** → Edit ทันที, รัน gate --warn, รายงานผล
- **Skip** → ข้ามไปบทความถัดไป, ไม่ปรับอะไร
- **แก้ stage** → กลับไป Step 5 (เลือก stage ใหม่)

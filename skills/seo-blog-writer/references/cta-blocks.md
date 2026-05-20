# CTA Blocks per funnel stage

ใช้ปลายบทความตาม `frontmatter.funnel_stage` + `frontmatter.cta_type`
ทุก block ต้องมี internal link อย่างน้อย 1 ไป pillar/บทความอื่น (รวมกับโควต้า min_total)
รวม CTA block แล้วต้องมี link ไป `config.internal_links.primary_pillar` (ตอนนี้ = `/services/automation`) อย่างน้อย 1 จุดในบทความ

---

## stage = tofu (รู้จักปัญหา) — cta_type = next_article

> 💡 **อ่านต่อ:** {{ชื่อบทความ MOFU ใน cluster เดียวกัน}}
>
> [{{anchor text}}]({{/blog/slug}}) — เปรียบเทียบทางเลือกแบบเข้าใจง่าย พร้อมข้อดี-ข้อเสียจริง
>
> หรือดูภาพรวม → [{{service name}}]({{PRIMARY_PILLAR}})

(ถ้ามี lead magnet ของ cluster นี้ — เพิ่มอีก 1 บรรทัด: "ดาวน์โหลด: [{{lead magnet}}]({{url}})")

---

## stage = mofu (ประเมินทางเลือก) — cta_type = soft_contact

> เปรียบเทียบเสร็จแล้วยังไม่ชัวร์? ลองคุยกับทีมเรา 15 นาที — ไม่ขาย ไม่ยัด
>
> - 💬 LINE: {{channels.line}}
> - 📞 โทร: {{channels.phone}}
> - 🌐 ดูบริการเต็ม: [{{service name}}]({{PRIMARY_PILLAR}})

---

## stage = bofu (ตัดสินใจซื้อ) — cta_type = quote_request

> **พร้อมเริ่มแล้ว?** ขอใบเสนอราคาฟรี ใน 1 วันทำการ
>
> - 📋 ขอใบเสนอราคา: [กรอกฟอร์ม]({{/contact}})
> - 💬 LINE: {{channels.line}}
> - 📞 โทร: {{channels.phone}}
>
> หรือดูรายละเอียดบริการ → [{{service name}}]({{PRIMARY_PILLAR}})

---

## stage = implementation (ลงมือทำ) — cta_type = lead_magnet

> **เอาไปใช้ได้เลย** — ดาวน์โหลด {{checklist/template}} ฟรี
>
> [{{lead magnet name}}]({{lead_magnet.url}})
>
> ทำเองแล้วติดขัด? เราจัด workshop 1-on-1 ได้ → [{{service name}}]({{PRIMARY_PILLAR}})

(ถ้ายังไม่มี lead_magnet ใน config → fallback เป็น next_article + แจ้ง warn)

---

## stage = shareable (insight/data)

> สรุปสั้น: {{1 ประโยค key insight}}
>
> ถ้าใช้ประโยชน์ ฝากแชร์ให้เพื่อน 👇 หรืออ่านต่อ → [{{related article}}]({{/blog/slug}})

---

## Rule of thumb
- ทุก stage ต้องมี link ไป `PRIMARY_PILLAR` อย่างน้อย 1 จุด (warn ถ้าไม่มี)
- replace `{{PRIMARY_PILLAR}}` ด้วย `config.internal_links.primary_pillar`
- replace `{{channels.*}}` ด้วย `config.social.channels.*`
- replace `{{lead_magnet.*}}` ด้วยตัวที่ match pillar จาก `config.cta.lead_magnets[]`

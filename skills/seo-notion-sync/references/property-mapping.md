# Property mapping — Notion ↔ Plugin

## tracking event → Notion Status
| tracking | Notion Status | กลุ่ม |
|---|---|---|
| research | Backlog | to_do |
| skipped | Skip | to_do |
| planned | Planned | in_progress |
| writing | Writing | in_progress |
| image_prompt | Image Prompt | in_progress |
| ready | Ready | in_progress |
| published | Published | complete |

> "writing" / "image_prompt" / "ready" ยังไม่มีเป็น tracking event โดยตรง — derive จากสภาพไฟล์:
> - `articles/<NN>-<slug>/<NN>-<slug>.md` มี → writing
> - `articles/<NN>-<slug>/prompts.md` มี → image_prompt
> - ไฟล์รูป cover/og มี → ready

---

## pillar → Notion Cluster (reverse mapping)
| pillar (plugin) | Notion Cluster |
|---|---|
| /services/automation | AI & Automation ⭐ primary |
| /services/seo | SEO |
| /services/paid-ads | Facebook & Google Ads |
| /services/web-design | Web Development |
| /services/social-media | Social Media |
| /services/production | Content Marketing |
| (none / general) | Digital Marketing |

## frontmatter → Notion property
| frontmatter key | Notion property | type |
|---|---|---|
| slug | Slug | text |
| title_th | Name | title |
| keyword (จาก research file) | Primary Keyword | text |
| funnel_stage | Stage | select |
| cta_type | CTA Type | select |
| pillar_primary | Cluster (via mapping) | select |
| seo_description | (ข้าม — ไม่ sync, ดูใน article file) | — |
| word count (compute) | Word Count | number |
| volume (จาก research) | Volume | number |
| intent (จาก research) | Search Intent | select |

## Status-specific property
- **Status = Published**: ต้อง set URL + Publish Date (จาก publisher event)
- **Status = Ready**: ต้อง set Word Count (compute จาก body)
- **Status = Backlog/Researching**: แค่ Stage + Cluster + Volume + Intent
- ทุก status: Slug + Primary Keyword + Stage + Cluster

## Match logic (find row to update)
1. ถ้ามี Slug → search property "Slug" = exact match
2. ถ้าไม่มี Slug → search property "Primary Keyword" = exact match
3. ถ้าทั้ง 2 ไม่มี match → create new row

## ห้าม push
- body content (อยู่ใน article file, ไม่ใช่ Notion)
- internal links list
- gate errors/warnings (ใช้ใน plugin เท่านั้น)
- credit/cost detail

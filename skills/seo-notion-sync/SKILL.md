---
name: seo-notion-sync
description: Sync SEO content pipeline ขึ้น Notion "SEO Blog" database (push status + property), pull change กลับ tracking, อัปเดต status รายตัว. ใช้ Notion MCP (mcp__claude_ai_Notion__*). Trigger "sync notion", "อัปเดต notion", "push ขึ้น notion", "เปลี่ยน status บทความ", "ดูใน notion", "ส่งขึ้น notion". ห้ามใช้ publish ลง Supabase — ใช้ seo-blog-publisher; ห้ามใช้เขียน — ใช้ seo-blog-writer.
---

# seo-notion-sync

## Purpose
- **Push** state ของ keyword/บทความ → Notion "SEO Blog" database (โผล่ใน Calendar)
- **Pull** การเปลี่ยนแปลงจาก Notion (เช่น คุณเปลี่ยน Status เป็น Skip) → tracking JSONL
- **Update** status รายตัว (CLI-style คำสั่ง: "เปลี่ยน status <slug> เป็น Published")
- ❌ ไม่ publish DB ❌ ไม่เขียนบทความ ❌ ไม่ถาม keyword

## Prerequisite
- `seo-blog.config.yaml` มี `notion.enabled: true` + `notion.database_id` valid
- Notion MCP เชื่อมต่อแล้ว (เห็น `mcp__claude_ai_Notion__*` ใน skill list)
- Notion database "SEO Blog" มี field: Status, Stage, Slug, Primary Keyword, Cluster, URL, Word Count, Volume, CTA Type, Notes, Rank Position, Publish Date

## Working Principles
- **Source of truth = `tracking/keywords.jsonl`** — Notion เป็น mirror สำหรับดูภาพรวม
- ทุกครั้งที่ sync → append `notion_sync` event ลง tracking
- **Slug = primary key** สำหรับ match row ใน Notion (upsert pattern: search by slug → update; ถ้าไม่เจอ → create)
- ถ้า keyword ยังไม่มี slug (เพิ่งทำ research) → match ด้วย Primary Keyword แทน
- **ห้ามเขียน body ลง Notion** — Notion เห็นแค่ properties, body จริงอยู่ใน `articles/<NN>-<slug>/<NN>-<slug>.md`
- ใช้ MCP tools เท่านั้น (ไม่มี script ของตัวเอง)

## Cluster ↔ Pillar mapping
อ่านจาก `config.notion.cluster_to_pillar` — ดูใน config

## Status mapping
อ่านจาก `config.notion.status_map`:

| Tracking event | → Notion Status |
|---|---|
| research | Backlog |
| skipped | Skip |
| planned | Planned |
| writing | Writing |
| image_prompt | Image Prompt |
| ready | Ready |
| published | Published |

## Workflow A — Push (default)

1. **Banner**: `node ${CLAUDE_PLUGIN_ROOT}/shared/scripts/lib/env-check.mjs --banner` + เช็ค `config.notion.enabled`
2. **โหลด state ปัจจุบัน**:
   - tracking events: `node ${CLAUDE_PLUGIN_ROOT}/shared/scripts/lib/tracking.mjs --tail 1000` (หรืออ่าน file ตรงๆ ก็ได้)
   - latestByKeyword → derive state ของแต่ละ keyword/slug
   - frontmatter `articles/<NN>-<slug>/<NN>-<slug>.md` (เพื่อ Stage, CTA Type, Word Count, URL จริง)
3. **AskUserQuestion เลือก scope**: "sync ทั้งหมด / เฉพาะที่เปลี่ยนตั้งแต่ครั้งก่อน / เฉพาะ slug ที่ระบุ"
4. **Diff preview**: เสนอลิสต์ row ที่จะ create/update + property ที่เปลี่ยน → confirm
5. **Apply ต่อ row**:
   - search ด้วย `mcp__claude_ai_Notion__notion-search` filter slug = X (หรือ Primary Keyword)
   - ถ้าไม่เจอ → `mcp__claude_ai_Notion__notion-create-pages` ใน parent = `config.notion.database_id`
   - ถ้าเจอ → `mcp__claude_ai_Notion__notion-update-page` (page URL จาก search result)
6. **Property ที่ push** (ทุก row):
   - Name (title) = keyword หรือ slug
   - Primary Keyword (text)
   - Slug (text)
   - Status (status) = `config.notion.status_map[<latest event>]`
   - Stage (select) = frontmatter หรือ tracking event field
   - Cluster (select) = reverse-map จาก `config.notion.cluster_to_pillar` (pillar → cluster)
   - CTA Type (select)
   - Volume (number)
   - Search Intent (select)
   - Word Count (number) — ถ้ามี frontmatter + นับได้
   - URL (url) — ถ้า status=Published
   - Publish Date (date) — ถ้า status=Published
7. **Log event**: pipe ลง `tracking.mjs`: `{"event":"notion_sync","keyword":"...","slug":"...","direction":"push","rows":<n>}`
8. ปิดท้ายแสดง `🔗 <database_url>` ให้คลิกดูได้

## Workflow B — Pull (sync กลับ)

1. **Banner**
2. **อ่าน Notion**: `mcp__claude_ai_Notion__notion-fetch` data source → query rows ที่ Status = Skip หรือ Published ใหม่ๆ (filter ตามเปอร์เซ็น)
3. **เทียบกับ tracking**: หา row ที่ Notion Status ใหม่กว่า tracking event ล่าสุด
4. **เสนอ AskUserQuestion**: "พบ X row Notion ใหม่กว่า tracking — sync กลับเลย?"
5. **Apply**: append tracking event ทุก row ที่เปลี่ยน (`event: skipped` / `published` แล้วแต่ Status)
6. ปิดท้ายสรุป

## Workflow C — Update รายตัว (CLI-style)

ผู้ใช้สั่ง: "เปลี่ยน status บทความ <slug> เป็น Skip" หรือ "เพิ่ม note ใน <slug>: ..."

1. **Parse**: slug + field + value
2. **Search ใน Notion**: `notion-search` filter slug
3. **Update**: `notion-update-page` page_id + property
4. **Log**: append `notion_sync` event
5. ปิดท้าย confirm สั้นๆ

## Auto-trigger จาก skill อื่น (config.notion.auto_sync)

| skill จบ | → ถาม / auto sync |
|---|---|
| seo-blog-research | "Sync 10 keyword ที่ research ใหม่ขึ้น Notion ไหม?" |
| seo-blog-plan | "Sync plan รายเดือนขึ้น Notion ไหม?" |
| seo-blog-writer | "Update status เป็น Writing บน Notion ไหม?" |
| seo-blog-image-prompt | "Update status เป็น Image Prompt บน Notion ไหม?" |
| seo-blog-publisher | "Update status เป็น Published + URL บน Notion ไหม?" |

โหมด `always` = sync เลยไม่ถาม. `never` = ข้าม. `ask` = ถามทุกครั้ง (default)

## Templates / References
| file | ใช้ที่ |
|---|---|
| `references/property-mapping.md` | mapping detail (event → status, pillar → cluster, frontmatter → Notion property) |

## Scripts
| script | step |
|---|---|
| `lib/env-check.mjs --banner` | 1 |
| `lib/tracking.mjs --tail/--stats` | 2, 7 |

## MCP tools ที่ใช้
- `mcp__claude_ai_Notion__notion-search` — หา page ตาม slug/keyword
- `mcp__claude_ai_Notion__notion-fetch` — อ่าน database/page detail
- `mcp__claude_ai_Notion__notion-create-pages` — สร้าง row ใหม่
- `mcp__claude_ai_Notion__notion-update-page` — แก้ property

## Edge Cases
- Notion MCP disconnect → แจ้งเตือน, ไม่ block flow อื่น
- slug ยังไม่มี (research stage) → match ด้วย Primary Keyword (cap 1 row ต่อ keyword)
- 2 row Notion ชน slug → เตือน + ถามผู้ใช้ว่าจะ merge หรือเก็บอันไหน
- Notion API rate limit → batch 10 row/รอบ + sleep 1s ถ้าจำเป็น

## Usage Example
- "sync notion" → banner → tracking 12 keyword → push 12 row ใหม่ + update 3 row เดิม → 🔗 link
- "เปลี่ยน status what-is-seo เป็น Skip" → search → update → log → ✅
- หลัง publish "publish บทความ" → auto/ask: "Update Notion เป็น Published?" → yes → update URL + Publish Date

# bsc-bestsolutions-seo

> **Claude Code marketplace plugin** สำหรับ pipeline SEO blog ของเว็บ [**bestsolutionscorp.com**](https://www.bestsolutionscorp.com) — เขียนบทความ → publish ลง Supabase → sync ขึ้น Notion อัตโนมัติ
> Site-specific fork จาก `bsc-seo-pipeline@1.0.0` (generic base) — ค่าทั้งหมด hard-code สำหรับเว็บนี้ ไม่ใช่ template ใช้ทั่วไป

## คืออะไร / ทำไมต้องมี

ก่อนใช้ plugin นี้ การเขียนบทความ SEO 1 ตัวต้องทำหลายขั้น manual:
1. หา keyword จาก DataForSEO เอง
2. เช็ค cannibalization กับบทความเก่าเอง
3. เขียน + ใส่ schema + voice + internal link เอง
4. สร้าง prompt รูป + upload Storage เอง
5. upsert ลง Supabase ผ่าน SQL/CLI เอง
6. update Notion ทุก step เอง

plugin นี้ทำให้เป็น **คำสั่งภาษาคน** เช่น `เขียนบทความ blog` → ทำให้ครบหมด พร้อม gate กันบทความ thin/duplicate + funnel-aware (TOFU/MOFU/BOFU/Impl/Shareable) + auto-sync Notion

## Funnel-aware (สำคัญ)

ทุกบทความ map เข้า buyer stage:
- **TOFU** "X คืออะไร" (1,400–2,200 คำ)
- **MOFU** "X vs Y" (1,500–2,400 คำ)
- **BOFU** "X ราคา/review" (800–1,600 คำ)
- **Implementation** "X template/วิธีทำ" (1,800–2,800 คำ)
- **Shareable** insight/viral (600–1,400 คำ)

target ratio ในแต่ละเดือน: 20/20/23/33/3 — plugin จะ warn ถ้า mix เพี้ยน + auto-pick "บทความถัดไป" จาก stage ที่ corpus ขาดมากสุด

ทุกบทความบังคับ link กลับ pillar หลัก `/services/automation`

## Skills (chain)
setup → audit → research → plan → writer → image-prompt → (ใส่รูป) → publisher → fb-post → (loop กลับ audit)

| skill | หน้าที่ |
|---|---|
| seo-blog-setup | สร้าง config + แนะนำ .env + tool readiness |
| seo-blog-audit | site-readiness + blog-content audit + funnel coverage + pillar authority (P0/P1/P2) |
| seo-blog-research | DataForSEO keyword/SERP + gap + cannibalization + stage tagging |
| seo-blog-plan | content plan รายเดือน + funnel ratio guardrail |
| seo-blog-writer | เขียนไทยตาม contract + CTA per stage + pre-gate (warn) + funnel-aware auto-pick |
| seo-blog-image-prompt | คิด prompt cover/OG/in-article + alt ไทย → prompts.md |
| seo-blog-publisher | gate (block) → upload รูป Storage → upsert Supabase |
| seo-blog-fb-post | แคปชั่น FB teaser + ลิงก์อ่านต่อ → fb.md |
| seo-blog-cta-refresh | อัปเดต CTA + funnel_stage + primary_pillar link ของบทความเก่า |
| seo-notion-sync | sync state ขึ้น Notion "SEO Blog" database + pull change กลับ + update รายตัว (ใช้ Notion MCP) |

ผู้ใช้วางไฟล์รูป (`cover.png`/`og.png`/`01.png`..) ลงโฟลเดอร์บทความเอง ระหว่าง image-prompt → publisher

## Architecture

```
content-project/                    ← เปิด Claude Code ที่นี่
├── .env                            ← Supabase + DataForSEO + PSI keys (gitignored)
├── seo-blog.config.yaml            ← config hard-code bestsolutionscorp
├── voice/style-notes.md            ← voice + feedback loop
├── audit/<date>-audit.md           ← จาก audit skill
├── research/
│   ├── _backlog.md                 ← keyword backlog (planned/done/skip)
│   └── <date>-<slug>.md            ← detail ต่อ topic
├── plans/<YYYY-MM>-plan.md         ← content plan รายเดือน + funnel mix
├── articles/<NN>-<slug>/           ← 1 โฟลเดอร์ = 1 บทความ
│   ├── <NN>-<slug>.md              ← body + frontmatter
│   ├── prompts.md                  ← prompt รูป
│   ├── cover.png / og.png / 01.png ← รูป (manual upload)
│   └── fb.md                       ← caption FB
└── tracking/keywords.jsonl         ← append-only event log (research → published)
```

Plugin source code อยู่คนละ repo — content-project แค่ install ผ่าน marketplace

## ติดตั้งใน content-project

```bash
# 1. ที่ content-project (ไม่ใช่ plugin repo)
cd <path-to-content-project>

# 2. add marketplace (ชี้ไป path ของ plugin บนเครื่อง)
/plugin marketplace add /path/to/bsc-bestsolutions-seo

# 3. install
/plugin install bsc-bestsolutions-seo@bsc-bestsolutions-seo-marketplace

# 4. copy config + .env + voice เข้า content-project root
cp /path/to/bsc-bestsolutions-seo/seo-blog.config.yaml .
cp /path/to/bsc-bestsolutions-seo/.env .
cp -r /path/to/bsc-bestsolutions-seo/voice .

# 5. เริ่มใช้
"ตรวจเว็บก่อนเขียน"        # audit
"หาเรื่องเขียน blog"        # research → backlog
"วาง plan blog เดือนนี้"    # plan
"เขียนบทความ blog"          # writer (auto-pick by funnel gap)
"publish บทความ"            # publisher
"sync notion"               # mirror state ขึ้น Notion
```

ดู workflow แบบเข้าใจง่าย → [`WORKFLOW.md`](./WORKFLOW.md)

## ENV ที่ต้องมี

```
# required
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...

# optional (degrade ได้ถ้าไม่มี)
DATAFORSEO_LOGIN=...
DATAFORSEO_PASSWORD=...
PSI_API_KEY=...
```

`.env` ต้อง gitignored ทุกที่ ห้าม commit

## Integration กับ Notion

Plugin sync state ขึ้น Notion "SEO Blog" database อัตโนมัติ — ตั้ง `notion.auto_sync` ใน config:
- `ask` (default) — ถามทุก skill จบ
- `always` — sync เลยไม่ถาม
- `never` — ปิด

ใช้ Notion MCP server (`mcp__claude_ai_Notion__*`) — ไม่ต้องลง CLI/SDK เอง

## shared/scripts
`seo-gate.mjs` (pure runGate + CLI) · `publish.mjs` (service-role upsert + Storage upload) · `dataforseo.mjs` · `audit.mjs` (funnelCoverage + pillarAuthority) · `psi.mjs` · `lib/{config,md,slugify,http,env-check,next-num,storage-check,funnel,tracking}.mjs`

## Dev

```bash
npm install
npm test          # 89/89 tests
```

## Tracking log

`tracking/keywords.jsonl` — append-only event log ทุก keyword
| event | trigger |
|---|---|
| research | research skill เจอ keyword |
| skipped | ผู้ใช้ปัดทิ้ง |
| planned | plan skill ลง slot |
| published | publisher upsert สำเร็จ |
| notion_sync | seo-notion-sync รัน |
| rank_check | (อนาคต) rank tracker app |

จะใช้เป็น single source of truth สำหรับ rank-tracker app ที่จะทำต่อ

## License

MIT — แต่ใช้กับเว็บอื่นต้อง fork แล้ว customize ค่าใน config + voice ใหม่หมด (ไม่ใช่ generic plugin)

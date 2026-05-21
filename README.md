# bsc-bestsolutions-seo

> **Site-specific fork** ของ [`bsc-seo-pipeline@1.0.0`](../bsc-seo-plugin/bsc-seo-pipeline) — customize เฉพาะเว็บ **bestsolutions.co.th**. ค่าทั้งหมด hard-code ตรง ๆ ไม่ใช่ generic plugin
> Funnel-aware: ทุกบทความ map เข้า `tofu | mofu | bofu | implementation | shareable` + บังคับ link กลับ pillar `/services/automation`

Claude Code marketplace plugin — end-to-end SEO pipeline ที่ publish ตรงลง Supabase (Option A, service-role, idempotent).

## Skills (chain)
setup → audit → research → plan → writer → image-prompt → (ใส่รูป) → publisher → fb-post → (loop กลับ audit)

| skill | หน้าที่ |
|---|---|
| seo-blog-setup | สร้าง config + แนะนำ .env + tool readiness |
| seo-blog-audit | site-readiness + blog-content audit (P0/P1/P2) |
| seo-blog-research | DataForSEO keyword/SERP + gap + cannibalization |
| seo-blog-plan | content plan รายเดือน (pillar-cluster) |
| seo-blog-writer | เขียนไทยตาม contract → `articles/<NN>-<slug>/` + pre-gate (warn) |
| seo-blog-image-prompt | คิด prompt cover/OG/in-article + alt ไทย → prompts.md |
| seo-blog-publisher | gate (block) → upload รูป Storage → upsert Supabase |
| seo-blog-fb-post | แคปชั่น FB teaser + ลิงก์อ่านต่อ → fb.md |
| seo-blog-cta-refresh | อัปเดต CTA + funnel_stage + primary_pillar link ของบทความเก่า |
| seo-notion-sync | sync state ขึ้น Notion "SEO Blog" database + pull change กลับ + update รายตัว (ใช้ Notion MCP) |

ผู้ใช้วางไฟล์รูป (`cover.png`/`og.png`/`01.png`..) ลงโฟลเดอร์บทความเอง ระหว่าง image-prompt → publisher

## shared/scripts
`seo-gate.mjs` (pure runGate + CLI) · `publish.mjs` (service-role upsert + Storage upload) · `dataforseo.mjs` · `audit.mjs` (funnelCoverage + pillarAuthority) · `psi.mjs` · `lib/{config,md,slugify,http,env-check,next-num,storage-check,funnel,tracking}.mjs`

## tracking
`tracking/keywords.jsonl` — append-only log ทุก keyword event (research → planned → published). ใช้เป็น single source of truth สำหรับ funnel auto-pick + แอพ rank-tracker ในอนาคต. ดู `tracking/README.md`

## ติดตั้งในโปรเจคอื่น
```
/plugin marketplace add <path>/bsc-seo-pipeline
/plugin install bsc-seo-pipeline@bsc-seo-pipeline-automation
# ใน content-project:
"ตั้งค่า seo blog"        # สร้าง config + .env
"ตรวจเว็บก่อนเขียน"       # audit
"หาเรื่องเขียน blog" → "วาง plan blog เดือนนี้" → "เขียนบทความ blog" → "publish บทความ"
```

## env (.env, gitignored)
required: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
optional: `DATAFORSEO_LOGIN`/`DATAFORSEO_PASSWORD`, `PSI_API_KEY`

## dev
```
npm install
npm test
```

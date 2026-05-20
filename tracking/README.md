# tracking/

## `keywords.jsonl` (append-only)
Single source of truth ของ keyword/topic ทุกตัวที่ผ่าน pipeline — research → planned → published

แต่ละบรรทัด = 1 event (JSON ตัวเดียว)

### Event types

| event | trigger | emitter | fields หลัก |
|---|---|---|---|
| `research` | เจอ keyword (รวมที่ไม่ได้เลือก) | seo-blog-research | keyword, stage, volume, intent, pillar, source |
| `planned` | ลง slot ใน plan รายเดือน | seo-blog-plan | keyword, slug, plan_month, stage |
| `published` | upsert ลง DB สำเร็จ | seo-blog-publisher | keyword, slug, url, published_at, stage |
| `skipped` | ผู้ใช้ปัดทิ้งจาก research | seo-blog-research | keyword, reason |
| `rank_check` | (อนาคต) เช็คอันดับ | rank-tracker app | keyword, slug, position, ts |

### ตัวอย่าง 1 keyword
```jsonl
{"ts":"2026-05-20T10:30:00Z","event":"research","keyword":"seo สำหรับ sme","stage":"tofu","volume":1300,"pillar":"/services/seo"}
{"ts":"2026-05-21T14:00:00Z","event":"planned","keyword":"seo สำหรับ sme","slug":"seo-for-sme","plan_month":"2026-06","stage":"tofu"}
{"ts":"2026-05-25T09:15:00Z","event":"published","keyword":"seo สำหรับ sme","slug":"seo-for-sme","url":"https://bestsolutionscorp.com/blog/seo-for-sme"}
```

### CLI helpers
```
node shared/scripts/lib/tracking.mjs --stats         # นับสถานะปัจจุบัน
node shared/scripts/lib/tracking.mjs --tail 20       # ดู 20 event ล่าสุด
echo '{"event":"...","keyword":"..."}' | node shared/scripts/lib/tracking.mjs   # append
```

### โน้ต
- **append-only** — อย่าแก้/ลบบรรทัดเก่า ใช้เพื่อ trace history
- ไฟล์นี้ commit ใน git (มี history มีค่า)
- อนาคต: แอพ rank-tracker จะอ่านไฟล์นี้ หรือ sync ขึ้น Supabase

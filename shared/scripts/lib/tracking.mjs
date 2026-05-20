// Append-only JSONL keyword tracking log.
// Single source of truth สำหรับ research → plan → publish history.
// อนาคต — แอพ rank-tracker จะอ่านไฟล์นี้/หรือ sync ขึ้น Supabase
import { appendFileSync, readFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const DEFAULT_PATH = 'tracking/keywords.jsonl';

/**
 * ISO timestamp + Bangkok offset
 */
function nowISO() {
  return new Date().toISOString();
}

/**
 * Append event เป็นบรรทัด JSON เดียว
 * @param {object} event { event, keyword, ... }
 * @param {string} [path] override path (default = tracking/keywords.jsonl in cwd)
 */
export function logEvent(event, path = resolve(process.cwd(), DEFAULT_PATH)) {
  if (!event?.event) throw new Error('logEvent: ต้องระบุ event type (research|planned|published|skipped|rank_check)');
  if (!event?.keyword && !event?.slug) throw new Error('logEvent: ต้องมี keyword หรือ slug อย่างน้อย 1 อย่าง');

  mkdirSync(dirname(path), { recursive: true });

  const row = {
    ts: event.ts || nowISO(),
    ...event,
  };
  // เรียงให้ ts ขึ้นก่อน + event ตามมา (อ่านง่ายตอน tail -f)
  const ordered = { ts: row.ts, event: row.event, ...row };
  // ลบ duplicate keys (Object spread ฝั่งหลังจะ override ts/event อยู่แล้ว — ใช้ JSON.stringify trick)
  const line = JSON.stringify(ordered);
  appendFileSync(path, line + '\n', 'utf8');
  return row;
}

/**
 * อ่านทุก event จาก JSONL → array
 * @param {string} [path]
 * @returns {object[]}
 */
export function readEvents(path = resolve(process.cwd(), DEFAULT_PATH)) {
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8')
    .split('\n')
    .filter((l) => l.trim())
    .map((l) => {
      try { return JSON.parse(l); } catch { return null; }
    })
    .filter(Boolean);
}

/**
 * คืนเหตุการณ์ล่าสุดของแต่ละ keyword (de-dup, keep latest by ts)
 * @param {object[]} events
 * @returns {Map<string, object>} key = keyword, value = latest event
 */
export function latestByKeyword(events) {
  const m = new Map();
  for (const e of events) {
    const k = e.keyword || e.slug;
    if (!k) continue;
    const prev = m.get(k);
    if (!prev || (e.ts && e.ts > prev.ts)) m.set(k, e);
  }
  return m;
}

/**
 * นับสถานะปัจจุบัน (จาก event ล่าสุดของแต่ละ keyword)
 */
export function statusCounts(events) {
  const latest = latestByKeyword(events);
  const counts = {};
  for (const e of latest.values()) {
    counts[e.event] = (counts[e.event] ?? 0) + 1;
  }
  return counts;
}

// CLI: tail / stats / append-from-stdin
if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const path = (() => {
    const i = args.indexOf('--path');
    return i >= 0 ? args[i + 1] : resolve(process.cwd(), DEFAULT_PATH);
  })();

  if (args.includes('--stats')) {
    const events = readEvents(path);
    console.log(JSON.stringify({
      total_events: events.length,
      unique_keywords: latestByKeyword(events).size,
      by_status: statusCounts(events),
      path,
    }, null, 2));
    process.exit(0);
  }

  if (args.includes('--tail')) {
    const events = readEvents(path);
    const n = parseInt(args[args.indexOf('--tail') + 1] ?? '10', 10);
    for (const e of events.slice(-n)) console.log(JSON.stringify(e));
    process.exit(0);
  }

  // default: read JSON from stdin → append
  const chunks = [];
  process.stdin.on('data', (c) => chunks.push(c));
  process.stdin.on('end', () => {
    try {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (!raw) {
        console.error('usage: tracking.mjs [--stats|--tail N|--path P] หรือ pipe JSON event เข้า stdin');
        process.exit(2);
      }
      const event = JSON.parse(raw);
      const row = logEvent(event, path);
      console.log(JSON.stringify(row));
    } catch (e) {
      console.error(`🔴 ${e.message}`);
      process.exit(1);
    }
  });
}

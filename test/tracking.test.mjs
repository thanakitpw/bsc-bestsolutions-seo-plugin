import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, existsSync, readFileSync, appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { logEvent, readEvents, latestByKeyword, statusCounts } from '../shared/scripts/lib/tracking.mjs';

function tmpFile() {
  const dir = mkdtempSync(resolve(tmpdir(), 'track-'));
  return { dir, path: resolve(dir, 'tracking/keywords.jsonl') };
}

test('logEvent: append + auto-create dir', () => {
  const { dir, path } = tmpFile();
  try {
    logEvent({ event: 'research', keyword: 'seo สำหรับ sme', stage: 'tofu', volume: 1300 }, path);
    assert.ok(existsSync(path));
    const events = readEvents(path);
    assert.equal(events.length, 1);
    assert.equal(events[0].keyword, 'seo สำหรับ sme');
    assert.equal(events[0].event, 'research');
    assert.ok(events[0].ts);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('logEvent: append-only (multiple calls)', () => {
  const { dir, path } = tmpFile();
  try {
    logEvent({ event: 'research', keyword: 'a', stage: 'tofu' }, path);
    logEvent({ event: 'planned', keyword: 'a', stage: 'tofu', slug: 'a' }, path);
    logEvent({ event: 'published', keyword: 'a', slug: 'a' }, path);
    const events = readEvents(path);
    assert.equal(events.length, 3);
    assert.deepEqual(events.map((e) => e.event), ['research', 'planned', 'published']);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('logEvent: reject if no event type', () => {
  const { dir, path } = tmpFile();
  try {
    assert.throws(() => logEvent({ keyword: 'x' }, path), /event type/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('logEvent: reject if no keyword AND no slug', () => {
  const { dir, path } = tmpFile();
  try {
    assert.throws(() => logEvent({ event: 'research' }, path), /keyword หรือ slug/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('readEvents: skip malformed lines', () => {
  const { dir, path } = tmpFile();
  try {
    logEvent({ event: 'research', keyword: 'a' }, path);
    // ใส่บรรทัดเสีย manual
    appendFileSync(path, '{not-json\n', 'utf8');
    logEvent({ event: 'research', keyword: 'b' }, path);
    const events = readEvents(path);
    assert.equal(events.length, 2);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('latestByKeyword: pick latest by ts', () => {
  const events = [
    { ts: '2026-05-20T10:00:00Z', event: 'research', keyword: 'a' },
    { ts: '2026-05-21T10:00:00Z', event: 'planned', keyword: 'a' },
    { ts: '2026-05-22T10:00:00Z', event: 'published', keyword: 'a' },
  ];
  const m = latestByKeyword(events);
  assert.equal(m.size, 1);
  assert.equal(m.get('a').event, 'published');
});

test('statusCounts: aggregate by current event', () => {
  const events = [
    { ts: '2026-05-20', event: 'research', keyword: 'a' },
    { ts: '2026-05-21', event: 'planned', keyword: 'a' },
    { ts: '2026-05-20', event: 'research', keyword: 'b' },
    { ts: '2026-05-20', event: 'research', keyword: 'c' },
  ];
  const counts = statusCounts(events);
  assert.equal(counts.planned, 1);
  assert.equal(counts.research, 2);
});

test('readEvents: empty file → []', () => {
  const { dir, path } = tmpFile();
  try {
    assert.deepEqual(readEvents(path), []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { funnelCoverage, readLocalArticleFrontmatters } from '../shared/scripts/audit.mjs';

function makeArticle(dir, name, frontmatter) {
  const folder = resolve(dir, 'articles', name);
  mkdirSync(folder, { recursive: true });
  const fm = Object.entries(frontmatter).map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : v}`).join('\n');
  writeFileSync(resolve(folder, `${name}.md`), `---\n${fm}\n---\n\n# ${name}\n\nเนื้อหา`);
}

const cfgFunnel = {
  funnel: { target_ratio: { tofu: 0.2, mofu: 0.2, bofu: 0.23, implementation: 0.33, shareable: 0.03 } },
};

test('readLocalArticleFrontmatters: pick first non-prompts/fb md', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'audit-'));
  try {
    makeArticle(dir, '01-foo', { slug: 'foo', funnel_stage: 'tofu' });
    // เพิ่ม prompts.md ที่ควรถูก skip
    writeFileSync(resolve(dir, 'articles', '01-foo', 'prompts.md'), 'should be skipped');
    const out = readLocalArticleFrontmatters(dir);
    assert.equal(out.length, 1);
    assert.equal(out[0].funnel_stage, 'tofu');
    assert.equal(out[0].folder, '01-foo');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('funnelCoverage: empty articles → no findings', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'audit-'));
  try {
    const r = funnelCoverage(cfgFunnel, dir);
    assert.deepEqual(r, []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('funnelCoverage: missing stages → P1', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'audit-'));
  try {
    makeArticle(dir, '01-a', { funnel_stage: 'tofu' });
    makeArticle(dir, '02-b', { funnel_stage: 'tofu' });
    const r = funnelCoverage(cfgFunnel, dir);
    assert.ok(r.some((f) => f.area === 'funnel-coverage' && f.msg.includes('ยังไม่มีบทความ stage')));
    assert.equal(r.find((f) => f.area === 'funnel-coverage').sev, 'P1');
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('funnelCoverage: mix ใกล้ target → no warn (ยกเว้น missing stage)', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'audit-'));
  try {
    // 10 บทความ mix ตรง target
    const stages = [
      ...Array(2).fill('tofu'),
      ...Array(2).fill('mofu'),
      ...Array(2).fill('bofu'),
      ...Array(3).fill('implementation'),
      ...Array(1).fill('shareable'),
    ];
    stages.forEach((s, i) => makeArticle(dir, `${String(i + 1).padStart(2, '0')}-x`, { funnel_stage: s }));
    const r = funnelCoverage(cfgFunnel, dir);
    // อาจมี warn เล็กน้อย (shareable 10% vs target 3%) — แต่ไม่ควรมี "ยังไม่มีบทความ stage"
    assert.ok(!r.some((f) => f.msg.includes('ยังไม่มีบทความ stage')));
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('funnelCoverage: skip ถ้า config ไม่มี target_ratio', () => {
  const dir = mkdtempSync(resolve(tmpdir(), 'audit-'));
  try {
    makeArticle(dir, '01-a', { funnel_stage: 'tofu' });
    const r = funnelCoverage({ funnel: {} }, dir);
    assert.deepEqual(r, []);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

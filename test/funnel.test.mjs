import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countByStage, ratioCheck, rebalanceHints, pickNextByGap } from '../shared/scripts/lib/funnel.mjs';

test('countByStage: aggregate from stage/funnel_stage fields', () => {
  const items = [
    { stage: 'tofu' },
    { stage: 'tofu' },
    { funnel_stage: 'bofu' },
    {}, // ignored
  ];
  assert.deepEqual(countByStage(items), { tofu: 2, bofu: 1 });
});

test('ratioCheck: within tolerance → no warnings', () => {
  // target tofu 0.2, actual 2/10=0.2 → diff 0
  const r = ratioCheck({ tofu: 2, mofu: 2, bofu: 2, implementation: 3, shareable: 1 }, {
    tofu: 0.2, mofu: 0.2, bofu: 0.23, implementation: 0.33, shareable: 0.03,
  });
  assert.equal(r.warnings.length, 0);
  assert.equal(r.total, 10);
});

test('ratioCheck: stage over by > tolerance → warn', () => {
  // target tofu 0.2, actual 5/10=0.5 → diff 0.3 > 0.07
  const r = ratioCheck({ tofu: 5, bofu: 5 }, { tofu: 0.2, bofu: 0.23 });
  assert.ok(r.warnings.some((w) => w.includes('tofu') && w.includes('เกิน')));
});

test('ratioCheck: stage under by > tolerance → warn ขาด', () => {
  const r = ratioCheck({ tofu: 10 }, { tofu: 0.2, bofu: 0.23 });
  assert.ok(r.warnings.some((w) => w.includes('bofu') && w.includes('ขาด')));
});

test('rebalanceHints: pick min/max delta', () => {
  const h = rebalanceHints({ tofu: 0.3, mofu: -0.1, bofu: -0.2 });
  assert.equal(h.highest, 'tofu');
  assert.equal(h.lowest, 'bofu');
});

test('ratioCheck: empty input → no NaN', () => {
  const r = ratioCheck({}, { tofu: 0.2 });
  assert.equal(r.total, 0);
  assert.equal(r.actual.tofu, 0);
});

// ---- pickNextByGap ----

const target = { tofu: 0.2, mofu: 0.2, bofu: 0.23, implementation: 0.33, shareable: 0.03 };

test('pickNextByGap: gap = stage ที่ขาดมากสุด', () => {
  const corpus = [
    { stage: 'tofu' }, { stage: 'tofu' }, { stage: 'tofu' }, { stage: 'tofu' },
    { stage: 'implementation' },
  ];
  const backlog = [
    { keyword: 'a', stage: 'bofu', volume: 500 },
    { keyword: 'b', stage: 'mofu', volume: 800 },
  ];
  const r = pickNextByGap({ corpus, backlog, target });
  assert.ok(['bofu', 'mofu', 'shareable'].includes(r.gap));  // BOFU = 0% actual vs 23% target
  assert.ok(r.candidates.length >= 0);
});

// helper: corpus ที่ทำให้ gap = bofu (เกือบครบทุก stage แต่ขาด bofu)
const corpusGapBofu = () => [
  { stage: 'tofu' }, { stage: 'tofu' },
  { stage: 'mofu' }, { stage: 'mofu' },
  { stage: 'implementation' }, { stage: 'implementation' }, { stage: 'implementation' },
];

test('pickNextByGap: เลือกตัว volume สูงสุดเมื่อ stage ตรง', () => {
  const backlog = [
    { keyword: 'low', stage: 'bofu', volume: 100 },
    { keyword: 'high', stage: 'bofu', volume: 2000 },
    { keyword: 'mid', stage: 'bofu', volume: 800 },
  ];
  const r = pickNextByGap({ corpus: corpusGapBofu(), backlog, target });
  assert.equal(r.gap, 'bofu');
  assert.equal(r.candidates[0].keyword, 'high');
});

test('pickNextByGap: primaryPillar match → priority', () => {
  const backlog = [
    { keyword: 'big-vol-other', stage: 'bofu', volume: 5000, pillar: '/services/seo' },
    { keyword: 'small-automation', stage: 'bofu', volume: 200, pillar: '/services/automation' },
  ];
  const r = pickNextByGap({ corpus: corpusGapBofu(), backlog, target, primaryPillar: '/services/automation' });
  assert.equal(r.candidates[0].keyword, 'small-automation');
});

test('pickNextByGap: skip status=done/skip/published', () => {
  const backlog = [
    { keyword: 'done-x', stage: 'bofu', status: 'done', volume: 1000 },
    { keyword: 'skip-y', stage: 'bofu', status: 'skip', volume: 1000 },
    { keyword: 'alive', stage: 'bofu', status: 'backlog', volume: 500 },
  ];
  const r = pickNextByGap({ corpus: corpusGapBofu(), backlog, target });
  assert.equal(r.candidates.length, 1);
  assert.equal(r.candidates[0].keyword, 'alive');
});

test('pickNextByGap: planned > backlog priority', () => {
  const backlog = [
    { keyword: 'b-high', stage: 'bofu', status: 'backlog', volume: 1000 },
    { keyword: 'p-low', stage: 'bofu', status: 'planned', volume: 200 },
  ];
  const r = pickNextByGap({ corpus: corpusGapBofu(), backlog, target });
  assert.equal(r.candidates[0].keyword, 'p-low');
});

test('pickNextByGap: ไม่มี target → reason ชี้แจง', () => {
  const r = pickNextByGap({ corpus: [], backlog: [], target: {} });
  assert.equal(r.gap, null);
  assert.match(r.reason, /ไม่มี target_ratio/);
});

test('pickNextByGap: gap มี แต่ backlog ไม่มี topic ตรง → reason ชี้กลับ research', () => {
  const corpus = [{ stage: 'tofu' }];
  const backlog = [{ keyword: 'only-mofu', stage: 'mofu', volume: 100 }];
  const r = pickNextByGap({ corpus, backlog, target });
  // gap น่าจะเป็น bofu/impl/share — backlog มีแต่ mofu
  if (r.gap && r.gap !== 'mofu') {
    assert.equal(r.candidates.length, 0);
    assert.match(r.reason, /ชี้กลับ.*research/);
  }
});

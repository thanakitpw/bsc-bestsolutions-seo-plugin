import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countByStage, ratioCheck, rebalanceHints } from '../shared/scripts/lib/funnel.mjs';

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

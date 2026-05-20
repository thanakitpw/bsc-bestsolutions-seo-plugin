// Funnel ratio math — ใช้ใน plan (guardrail) และ audit (corpus coverage)
// pure functions, ไม่มี side effect

/**
 * นับจำนวน stage ในชุด slot/บทความ
 * @param {Array<{stage?:string, funnel_stage?:string}>} items
 * @returns {Record<string, number>}
 */
export function countByStage(items) {
  const out = {};
  for (const it of items) {
    const s = it?.stage ?? it?.funnel_stage ?? null;
    if (!s) continue;
    out[s] = (out[s] ?? 0) + 1;
  }
  return out;
}

/**
 * คำนวณ ratio actual vs target + ส่งกลับ deltas
 * @param {Record<string, number>} counts
 * @param {Record<string, number>} target target ratio (เช่น {tofu:0.2, ...})
 * @param {number} tolerance ส่วนต่างที่ยอม (default 0.07 = ±7%)
 * @returns {{actual:Record<string,number>, deltas:Record<string,number>, total:number, warnings:string[]}}
 */
export function ratioCheck(counts, target = {}, tolerance = 0.07) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const actual = {};
  const deltas = {};
  const warnings = [];

  const allStages = new Set([...Object.keys(counts), ...Object.keys(target)]);
  for (const s of allStages) {
    const a = total > 0 ? (counts[s] ?? 0) / total : 0;
    const t = target[s] ?? 0;
    actual[s] = a;
    deltas[s] = a - t;
    if (t > 0 && Math.abs(a - t) > tolerance) {
      const direction = a > t ? 'เกิน' : 'ขาด';
      warnings.push(`${s}: ${(a * 100).toFixed(0)}% ${direction} (target ${(t * 100).toFixed(0)}%, ส่วนต่าง ${(Math.abs(a - t) * 100).toFixed(0)}%)`);
    }
  }
  return { actual, deltas, total, warnings };
}

/**
 * แนะนำ rebalance — stage ที่ขาด/เกินมากที่สุด
 * @param {Record<string,number>} deltas
 * @returns {{lowest:string|null, highest:string|null}}
 */
export function rebalanceHints(deltas) {
  let lowest = null, highest = null;
  let minD = Infinity, maxD = -Infinity;
  for (const [s, d] of Object.entries(deltas)) {
    if (d < minD) { minD = d; lowest = s; }
    if (d > maxD) { maxD = d; highest = s; }
  }
  return { lowest, highest };
}

/**
 * เสนอ "บทความถัดไป" ตาม funnel gap
 * @param {{corpus:Array, backlog:Array, target:Record<string,number>, topN?:number, primaryPillar?:string}} input
 *   - corpus: บทความ published แล้ว [{stage, slug, ...}]
 *   - backlog: keyword/topic ที่ยังไม่ publish [{keyword, stage, volume, pillar, status, ...}]
 *   - target: target_ratio
 *   - topN: จำนวน candidate ส่งกลับ (default 3)
 *   - primaryPillar: ถ้ากำหนด, ให้ priority แก่ backlog ที่ pillar=primaryPillar
 * @returns {{gap:string|null, deltas:Record<string,number>, candidates:Array, reason:string}}
 */
export function pickNextByGap({ corpus = [], backlog = [], target = {}, topN = 3, primaryPillar = '' }) {
  if (Object.keys(target).length === 0) {
    return { gap: null, deltas: {}, candidates: [], reason: 'ไม่มี target_ratio ใน config — ข้าม auto-pick' };
  }

  const counts = countByStage(corpus);
  const { deltas } = ratioCheck(counts, target, 0);
  const hints = rebalanceHints(deltas);
  const gap = hints.lowest;

  if (!gap) {
    return { gap: null, deltas, candidates: [], reason: 'ไม่มี gap ชัดเจน' };
  }

  // กรอง backlog ที่ stage = gap + ยังไม่ publish/skip
  const eligible = backlog.filter((b) => {
    const status = (b.status || 'backlog').toLowerCase();
    if (status === 'done' || status === 'skip' || status === 'published') return false;
    return b.stage === gap;
  });

  // priority: pillar=primaryPillar ก่อน · status=planned ก่อน backlog · volume สูงก่อน
  eligible.sort((a, b) => {
    const aPillar = primaryPillar && a.pillar === primaryPillar ? 1 : 0;
    const bPillar = primaryPillar && b.pillar === primaryPillar ? 1 : 0;
    if (aPillar !== bPillar) return bPillar - aPillar;

    const statusRank = (s) => (s === 'planned' ? 2 : s === 'backlog' ? 1 : 0);
    const aS = statusRank((a.status || 'backlog').toLowerCase());
    const bS = statusRank((b.status || 'backlog').toLowerCase());
    if (aS !== bS) return bS - aS;

    const aVol = Number(a.volume) || 0;
    const bVol = Number(b.volume) || 0;
    return bVol - aVol;
  });

  const candidates = eligible.slice(0, topN);
  const reason = candidates.length
    ? `Corpus ขาด stage "${gap}" มากสุด (delta ${(deltas[gap] * 100).toFixed(0)}%) — เสนอ ${candidates.length} candidate`
    : `Corpus ขาด stage "${gap}" แต่ backlog ไม่มี topic ที่ตรง — ชี้กลับ seo-blog-research`;

  return { gap, deltas, candidates, reason };
}

// CLI: รับ JSON {items:[...], target:{...}, tolerance:0.07} จาก stdin หรือ --items/--target
if (import.meta.url === `file://${process.argv[1]}`) {
  const chunks = [];
  process.stdin.on('data', (c) => chunks.push(c));
  process.stdin.on('end', () => {
    try {
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      const input = raw ? JSON.parse(raw) : {};
      const items = input.items || [];
      const target = input.target || {};
      const tolerance = input.tolerance ?? 0.07;
      // mode: ถ้ามี backlog → pickNextByGap; ไม่งั้น → ratioCheck
      if (input.backlog) {
        const r = pickNextByGap({
          corpus: items,
          backlog: input.backlog,
          target,
          topN: input.topN ?? 3,
          primaryPillar: input.primaryPillar || '',
        });
        console.log(JSON.stringify(r, null, 2));
      } else {
        const counts = countByStage(items);
        const r = ratioCheck(counts, target, tolerance);
        console.log(JSON.stringify({ counts, ...r, hints: rebalanceHints(r.deltas) }, null, 2));
      }
    } catch (e) {
      console.error(`🔴 ${e.message}`);
      process.exit(2);
    }
  });
}

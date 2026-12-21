// block-aware-study.js: do bots read the defender's shot-blocking before they shoot? (issue #195, docs/bot-iq.md)
// 1v1 half court, same seeds on every row, the home bot against one defender; only the defender's height,
// wingspan and block rating change. Prints, for the home bot's field-goal attempts: shots and points per game,
// blocked share, and the shots taken with the defender inside 1.2 m, and how many of those were blocked.
//   node tools/block-aware-study.js [--games 12] [--minutes 5] [--seed 1] [--iq 100] [--set k=v,k=v]
'use strict';
const os = require('os');
const { runInWorkers } = require('../sim/pool');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const N = +arg('--games', 12), minutes = +arg('--minutes', 5), seed0 = +arg('--seed', 1), iq = arg('--iq', undefined);
const extra = {}; for (const kv of (arg('--set', '') || '').split(',').filter(Boolean)) { const [k, v] = kv.split('='); extra[k] = isNaN(+v) ? v : +v; }
const ROWS = [
  ['small 1.85 m, block 50', { defHeight: 1.85, defWingspan: 1.9, defBlock: 50 }],
  ['average 1.98 m, block 50', { defBlock: 50 }],
  ['tall 2.16 m / 2.34, block 50', { defHeight: 2.16, defWingspan: 2.34, defBlock: 50 }],
  ['average, block 0', { defBlock: 0 }],
  ['average, block 99', { defBlock: 99 }],
  ['tall, block 99', { defHeight: 2.16, defWingspan: 2.34, defBlock: 99 }],
];
(async () => {
  console.log('row'.padEnd(30) + ['shots/g', 'pts/g', 'blocked%', 'close/g', 'close blk%', 'FG%'].map(s => s.padStart(11)).join(''));
  for (const [label, set] of ROWS) {
    const jobs = []; for (let i = 0; i < N; i++) jobs.push({ seed: seed0 + i, minutes, defender: true, rules: 'half', timingSd: 0.045, home: 'bot', settings: { ...set, ...extra }, homeBot: iq !== undefined ? { iq: +iq } : undefined, record: false });
    const t = { sh: 0, made: 0, pts: 0, blk: 0, close: 0, closeBlk: 0 };
    await runInWorkers(jobs, { threads: os.availableParallelism ? os.availableParallelism() : 4, onResult: r => {
      for (const s of r.shots) { if (s.team !== 'home' || s.ft) continue; t.sh++; if (s.made) { t.made++; t.pts += s.three ? 3 : 2; } if (s.blocked) t.blk++; if (s.defDist < 1.2) { t.close++; if (s.blocked) t.closeBlk++; } }
    } });
    const f = (x, d = 1) => x.toFixed(d).padStart(11);
    console.log(label.padEnd(30) + f(t.sh / N) + f(t.pts / N) + f(100 * t.blk / Math.max(1, t.sh)) + f(t.close / N) + f(100 * t.closeBlk / Math.max(1, t.close)) + f(100 * t.made / Math.max(1, t.sh)));
  }
})().catch(e => { console.error(e); process.exit(1); });

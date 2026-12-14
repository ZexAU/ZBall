// block-study.js: what happens after a blocked shot. Plays headless half-court games and, for every block, reads
// the session log forward to the first thing that settles the possession.
//   node tools/block-study.js [--matches 16] [--seed 1] [--defender big] [--teammate]
// Prints block count, where the ball went (speed, direction spread, depth behind the shooter) and who got it.
'use strict';
const os = require('os');
const { runInWorkers } = require('../sim/pool');
const a = process.argv.slice(2), arg = (k, d) => { const i = a.indexOf(k); return i < 0 ? d : a[i + 1]; };
const N = +arg('--matches', 16), seed0 = +arg('--seed', 1), def = arg('--defender', 'big'), teammate = a.includes('--teammate');
const jobs = []; for (let i = 0; i < N; i++) jobs.push({ seed: seed0 + i, minutes: 10, defender: true, defBuild: def, timingSd: 0.045, rules: 'half', teammate, home: 'bot', keepLog: true, logMax: 1e7 });
const num = s => parseFloat(s.replace(/[^0-9.\-]/g, ''));
const out = { blocks: 0, outcome: {}, speeds: [], dirs: [], backs: [], shots: 0, pts: 0, poss: 0, tps: 0, tpBlocked: 0 };
runInWorkers(jobs, { threads: os.availableParallelism ? os.availableParallelism() : 4, strip: ['shots'], onResult: r => {
  const L = (r.log || '').split('\n'); let offense = 'you';
  for (let i = 0; i < L.length; i++) {
    const l = L[i], mp = l.match(/Possession: (you|defender) on the ball/); if (mp) { offense = mp[1]; continue; }
    if (!/DEFEND BLOCK:/.test(l)) continue;
    out.blocks++;
    const m = l.match(/-> ([\d.]+) m\/s, now ([\d.]+) m\/s (toward|away from) the basket and ([\d.]+) m\/s (up|down)/);
    if (m) { out.speeds.push(+m[1]); out.dirs.push((m[3] === 'toward' ? 1 : -1) * +m[2]); }
    let res = 'unsettled';
    for (let j = i + 1; j < Math.min(L.length, i + 400); j++) {
      const q = L[j];
      let x;
      if ((x = q.match(/(Offensive|Defensive) rebound, (you|defender)/))) { res = (x[2] === offense) ? 'offence recovers' : 'defence recovers'; break; }
      if (/after out of bounds/.test(q)) { res = 'out of bounds'; break; }
      if (/Shooting foul|Fouled in the act|Foul on/.test(q) && !/Defender goes round/.test(q)) { res = 'foul'; break; }
      if (/Two-pointer|Three-pointer/.test(q)) { res = 'score'; break; }
      if (/Possession:/.test(q)) { res = 'turnover/possession change'; break; }
      if (/Shot clock violation|shot clock/i.test(q) && /violation/i.test(q)) { res = 'shot clock'; break; }
    }
    out.outcome[res] = (out.outcome[res] || 0) + 1;
  }
}}).then(() => {
  const mean = v => v.length ? v.reduce((s, x) => s + x, 0) / v.length : 0, sd = v => { const m = mean(v); return Math.sqrt(mean(v.map(x => (x - m) ** 2))); };
  console.log('defender ' + def + ', ' + N + ' games, blocks ' + out.blocks);
  console.log('speed off the hand  mean ' + mean(out.speeds).toFixed(2) + ' sd ' + sd(out.speeds).toFixed(2) + ' m/s');
  console.log('toward(+)/away(-) the basket  mean ' + mean(out.dirs).toFixed(2) + ' sd ' + sd(out.dirs).toFixed(2) + ' m/s; away share ' + Math.round(100 * out.dirs.filter(x => x < 0).length / Math.max(1, out.dirs.length)) + '%');
  for (const [k, v] of Object.entries(out.outcome).sort((p, q) => q[1] - p[1])) console.log('  ' + k.padEnd(28) + v + '  (' + Math.round(100 * v / out.blocks) + '%)');
}).catch(e => { console.error(e); process.exit(1); });

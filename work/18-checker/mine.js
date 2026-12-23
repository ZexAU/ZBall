// mine.js PAGE.html [part parts]: writes /tmp/t/mine-<part>.json. takes the two plain scripts out of the page itself and runs them with a stick script of my own.
// Nothing of the researcher's measuring is used. What the ball is doing is read from its path alone (three places in a row), not from its own notes.
'use strict';
const fs = require('fs'), vm = require('vm'), [page, part = 0, parts = 1] = process.argv.slice(2), DT = 1 / 120, G = 9.81, R = 0.12;
const src = [...fs.readFileSync(page, 'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n;') + '\n;[Man,Ball]';
const [Man, Ball] = vm.runInNewContext(src, { console, Math, Float32Array, Float64Array, Int16Array, Uint8Array, Int8Array, Int32Array, Uint16Array, Uint32Array, atob, Buffer, performance });
const U = Math.SQRT1_2, W = { W: [0, 1], S: [0, -1], D: [-1, 0], A: [1, 0], 0: [0, 0], WD: [-U, U], WA: [U, U], SD: [-U, -U], SA: [U, -U] };
const alt = (t0, step, n, a, b) => Array.from({ length: n }, (_, i) => [t0 + i * step, i % 2 ? b : a]);
const CASES = { stand: [[], 5], half: [[[1, 'W', 0.5]], 6], run: [[[1, 'W']], 6] };
for (const d of ['W', 'WD', 'D', 'SD', 'S', 'SA', 'A', 'WA']) CASES['start ' + d] = [[[1, d]], 3.2];
for (const d of ['D', 'A', 'S']) CASES['cut W ' + d] = [[[1, 'W'], [3, d]], 5.2];
CASES['side 0.45'] = [alt(1, 0.45, 11, 'D', 'A'), 5.95]; CASES['side 0.8'] = [alt(1, 0.8, 7, 'D', 'A'), 6.6]; CASES['let go'] = [[[1, 'W'], [3, '0']], 5];
const PH = 10, sub = (a, b) => [a.x - b.x, a.y - b.y, a.z - b.z], len = v => Math.hypot(...v);
function seg(p, a, b) { const d = sub(b, a), e = sub(p, a), k = Math.max(0, Math.min(1, (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2))); return { x: a.x + d[0] * k, y: a.y + d[1] * k, z: a.z + d[2] * k }; }
const out = [];
let id = -1;
for (const [name, [plan, end]] of Object.entries(CASES)) for (let ph = 0; ph < PH; ph++) for (const hand of [-1, 1]) {
  if (++id % parts != part) continue;
  const m = Man.make({}), m0 = Man.make({}), J0 = Man.step(m, { x: 0, z: 0 }, DT); Man.step(m0, { x: 0, z: 0 }, DT); const b = Ball.make(m, J0, hand), rows = [];
  let cur = [0, 0], from = cur, to = cur, t0 = -9, k = 0; const off = ph * 0.067;
  for (let i = 0; i < Math.round((end + off) * 120); i++) { const t = i * DT;
    while (k < plan.length && t >= plan[k][0] + off - 1e-9) { from = cur; to = W[plan[k][1]].map(v => v * (plan[k][2] || 1)); t0 = t; k++; }
    const u = Math.min(1, (t - t0 + DT) / 0.1); cur = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u];
    const s = { x: cur[0], z: cur[1] }, K0 = Man.step(m0, s, DT), K = Ball.step(b, m, Man.step(m, s, DT), DT);
    rows.push({ t: +t.toFixed(4), b: [b.x, b.y, b.z], v: [m.vx, m.vz], h: b.hand, K: Object.fromEntries(Object.entries(K).filter(([, q]) => q && q.x !== undefined).map(([n, q]) => [n, [q.x, q.y, q.z]])), K0: Object.fromEntries(Object.entries(K0).filter(([, q]) => q && q.x !== undefined).map(([n, q]) => [n, [q.x, q.y, q.z]])), own: b.info && b.info.state, apart: b.info && b.info.apart });
  }
  out.push({ name, ph, hand, off, plan, rows });
}
module.exports = { out };
fs.writeFileSync(`/tmp/t/mine-${part}.json`, JSON.stringify(out.map(o => ({ ...o, rows: o.rows.map(r => ({ ...r, b: r.b.map(x => +x.toFixed(6)), K: undefined, K0: undefined, k: Object.values(r.K).flat().map(x => +x.toFixed(4)), k0: Object.values(r.K0).flat().map(x => +x.toFixed(4)) })), names: Object.keys(o.rows[0].K) }))));

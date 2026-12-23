// run.js: the stick through a script, 120 a second (0.1 s to go over), Trial A's man alone (A) and the same man with the ball (T). run(plan, { swap: [seconds] })
'use strict';
const { Man } = require('./inject.js'), Ball = require('./ball.js'), DT = 1 / 120, D = { W: [0, 1], S: [0, -1], D: [-1, 0], A: [1, 0], 0: [0, 0] };
for (const n of ['WD', 'WA', 'SD', 'SA']) D[n] = [(D[n[0]][0] + D[n[1]][0]) * Math.SQRT1_2, (D[n[0]][1] + D[n[1]][1]) * Math.SQRT1_2];
function run(plan, o = {}) {
  const m = Man.make({}), T = [], A = [], B = [], I = []; let J = Man.step(m, { x: 0, z: 0 }, DT), cur = [0, 0], from = [0, 0], k = -1, t0 = 0; const b = Ball.make(m, J, o.hand || -1), end = plan[plan.length - 1][0], sw = (o.swap || []).slice();
  for (let i = 0; i / 120 < end - 1e-9; i++) { const t = i / 120; while (k + 1 < plan.length && t >= plan[k + 1][0] - 1e-9) { k++; if (plan[k][1] !== undefined) { from = cur.slice(); t0 = plan[k][0]; } }
    const to = k >= 0 && plan[k][1] !== undefined ? D[plan[k][1]] : cur, u = Math.min(1, (t - t0) / 0.1); cur = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u]; while (sw.length && t >= sw[0]) { sw.shift(); Ball.swap(b); }
    J = Man.step(m, { x: cur[0], z: cur[1] }, DT); const K = Ball.step(b, m, J, DT); A.push(J); T.push(K); B.push({ t, x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, mx: m.x, mz: m.z, mvx: m.vx, mvz: m.vz, yaw: m.yaw, clip: m.c.id + (m.c.mir ? 'm' : ''), at: m.c.from + m.i / 60, down: Man.ahead(m, 0).down }); I.push(b.info); }
  return { T, A, B, I, b, m, log: b.log };
}
module.exports = { run, D, DT, Man, Ball };
if (require.main === module) { const r = run(JSON.parse(process.argv[2]), JSON.parse(process.argv[3] || '{}')); for (const l of r.log) console.log(l.t.toFixed(2), l.k, l.hand > 0 ? 'L' : 'R', Object.entries(l).filter(([k]) => !['t', 'k', 'hand'].includes(k)).map(([k, v]) => k + ' ' + (+v).toFixed(2)).join('  ')); let g = 0, n = 0, w = 0, e = 0; for (const i of r.I) { if (i.state === 'hand') { g += i.apart; n++; w = Math.max(w, i.apart); } e = Math.max(e, i.lean); } console.log('hand', (n / r.I.length).toFixed(2), 'apart mean', (g / n).toFixed(3), 'most', w.toFixed(3), 'lean most', (e * 57.3).toFixed(0)); }

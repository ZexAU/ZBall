// plays.js : the plays the numbers are taken from. play(man, plan, { ball }) -> [{ t, J, x, z, v, s, m }]; the stick takes 0.1 s to go over
'use strict';
const DT = 1 / 120, dirs = [...Array(8)].map((_, i) => [Math.sin(i * Math.PI / 4), Math.cos(i * Math.PI / 4)]);
const P = { stand: [], start: [], jog: [], shuffle: [], l2: [] };
P.stand.push([[0, 0, 0]], [[0, 0, 0], [.6, 0, 1], [2.2, 0, 0]], [[0, 0, 0], [.6, .7, .7], [1.8, 0, 0]], [[0, 0, 0], [.6, 0, 1], [1.6, 1, 0], [2.6, 0, 0]], [[0, 0, 0], [.6, -.5, 0], [2, 0, 0]]);
for (const d of dirs) for (const t of [1.2, 1.7]) P.start.push([[0, 0, 0], [t, d[0], d[1]]]);
for (const d of dirs.slice(0, 4)) P.jog.push([[0, 0, 0], [.6, d[0], d[1]]]);
for (const g of [.3, .4]) for (const [a, b] of [[0, 2], [2, 6], [6, 2]]) P.shuffle.push([[0, 0, 0], ...[...Array(10)].map((_, i) => [1.2 + i * g, ...dirs[i % 2 ? a : b].map(x => x * .55)]), [1.2 + 10 * g, 0, 0]]);
for (const d of [2, 6, 1, 7]) P.l2.push([[0, 0, 0, 1], [1, ...dirs[d], 1], [2.4, ...dirs[(d + 4) % 8], 1], [3.8, 0, 0, 1]]);
const LONG = { stand: 7, start: 3.2, jog: 7, shuffle: 5.6, l2: 4.6 };
function play(man, plan, { ball = 0, secs = 6, hook } = {}) { const m = man.make({}); if (!ball) { m.ballOf = null; m.ball = 0; } const F = []; let k = -1, cur = [0, 0], from = [0, 0], t0 = -9, low = false;
  for (let i = 0; i < secs * 120; i++) { const t = i * DT; while (k + 1 < plan.length && plan[k + 1][0] <= t + 1e-9) { k++; from = cur; t0 = plan[k][0]; low = !!plan[k][3]; } const u = Math.min(1, (t - t0) / .1), q = plan[k]; cur = [from[0] + (q[1] - from[0]) * u, from[1] + (q[2] - from[1]) * u];
    const J = man.step(m, { x: cur[0], z: cur[1], low }, DT), b = m.ballOf; F.push({ t, J, x: m.x, z: m.z, vx: m.vx, vz: m.vz, v: Math.hypot(m.vx, m.vz), yaw: m.yaw, s: cur, low, clip: m.c.id + (m.c.mir ? 'm' : ''), at: m.c.from + m.i / 60, b: b && { x: b.x, y: b.y, z: b.z, state: b.state, hand: b.hand, to: b.to, gap: b.apart } }); if (hook) hook(m, F); } return F; }
module.exports = { P, LONG, play, DT };

// run23.js: one stick script, 120 a second, 0.1 s to go over, for any of the men with a ball: 'lean' (version a), 'wait' (b), 'none' (the new hand, the ball has no say), 'C' (Ball trial C as it was). -> rows as faults.js wants them
'use strict';
const DT = 1 / 120, U = Math.SQRT1_2, K = { W: [0, 1], S: [0, -1], D: [-1, 0], A: [1, 0], 0: [0, 0], WD: [-U, U], WA: [U, U], SD: [-U, -U], SA: [U, -U], w: [0, .5], d: [-.5, 0], a: [.5, 0], s: [0, -.5] };
let Man, BallOf, MB; const need = () => { if (!Man) { Man = require('./man3.js')(require('./pool3.js'), { own: /^(102_|[MF]\d_|06_|bp)/ }); BallOf = require('./hand.js'); MB = BallOf(Man); } return MB; };
const mid = (J, n) => ({ x: (J['wrist' + n].x + J['tip' + n].x) / 2, y: (J['wrist' + n].y + J['tip' + n].y) / 2, z: (J['wrist' + n].z + J['tip' + n].z) / 2 });
// stick: t -> [x, z]; swaps: seconds
function drive(who, stick, end, o = {}) {
  let M, B, C = who === 'C'; if (C) { const r = require('../18-researcher/run.js'); M = r.Man; B = r.Ball; } else { B = need(); M = Man; }
  const m = M.make({}), R = [], sw = (o.swap || []).slice(); let J = M.step(m, { x: 0, z: 0 }, DT); const b = C ? B.make(m, J, o.hand || -1) : B.make(m, J, o.hand || -1, { lean: who === 'lean' || who === 'both' ? B.S.wNear : 0, wait: who === 'wait' || who === 'both' ? 1 : 0 });
  for (let i = 0; i * DT < end; i++) { const t = i * DT, s = stick(t); while (sw.length && t >= sw[0]) { sw.shift(); B.swap(b); } const st = { x: s[0], z: s[1] }; const K_ = C ? B.step(b, m, M.step(m, st, DT), DT) : B.go(b, m, st, DT);
    R.push({ t, b: { x: b.x, y: b.y, z: b.z }, bv: [b.vx, b.vy, b.vz], held: b.state === 'hand', hand: b.state === 'hand' ? b.hand : b.to, P: { L: mid(K_, 'L'), R: mid(K_, 'R') }, vx: m.vx, vz: m.vz, px: m.x, pz: m.z, yaw: m.yaw, J: o.joints === false ? null : K_, I: b.info, st, clip: m.c.id + (m.c.mir ? 'm' : ''), down: M.ahead(m, 0).down });
    if (o.gone && b.state === 'air' && (Math.hypot(b.x - m.x, b.z - m.z) > 2.2 || b.t > 1.6)) { o.gone(t, b); break; } }
  return { R, b, m, log: b.log };
}
// plan: [[seconds, key], ..., [end]], shifted by d after the first
function keys(plan, d = 0) { const p = plan.map(([t, k], i) => i ? [t + d, k] : [t, k]); return [t => { let k = 0; while (k + 1 < p.length && p[k + 1][1] !== undefined && t >= p[k + 1][0] - 1e-9) k++; let from = [0, 0]; for (let j = 0; j <= k; j++) { const a = j < k ? p[j + 1][0] : t, u = Math.min(1, (a - p[j][0]) / .1), to = K[p[j][1]]; from = [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u]; } return from; }, p[p.length - 1][0]]; }
const side = (g, n, t0 = 1.5, jog) => [[0, '0'], ...(jog ? [[1.5, 'W']] : []), ...[...Array(n)].map((_, i) => [t0 + i * g, i % 2 ? 'A' : 'D']), [t0 + n * g + 1]];
const CASES = { standing: [[0, '0'], [7]], 'half stick': [[0, '0'], [1.5, 'w'], [7]], run: [[0, '0'], [1.5, 'W'], [7]], 'W then D': [[0, '0'], [1.5, 'W'], [3.3, 'D'], [5.6]], 'W then A': [[0, '0'], [1.5, 'W'], [3.3, 'A'], [5.6]], 'W then S': [[0, '0'], [1.5, 'W'], [3.3, 'S'], [5.8]], 'let go': [[0, '0'], [1.5, 'W'], [3.3, '0'], [5.6]], 'side 0.45': side(.45, 10), 'side 0.45 jog': side(.45, 10, 3.3, 1), 'side 0.8': side(.8, 6), 'side 0.8 jog': side(.8, 6, 3.3, 1) };
for (const k of ['W', 'WD', 'D', 'SD', 'S', 'SA', 'A', 'WA']) CASES['start ' + k] = [[0, '0'], [1.5, k], [4]];
const T0 = n => /^(W then|let go)|jog/.test(n) ? 3.3 : 1.5;
module.exports = { drive, keys, CASES, T0, K, DT, need, side, man: () => (need(), Man) };

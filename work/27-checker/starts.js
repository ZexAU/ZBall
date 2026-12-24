// Starts from a stand on many stances: he stands after a little walk to somewhere, waits, then the stick goes over with R2 held. MEN TOP BALL
const { start, DT } = require('./man.js'), n = process.argv[2], top = +process.argv[3], ball = process.argv[4] === '1'; let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const T0 = [], V = [[], [], []], T95 = [], D95 = [], byTurn = {}; const cases = +process.argv[5] || 60;
for (let c = 0; c < cases; c++) {
  const r = start(n, top, ball), { man } = r, a0 = rnd() * 6.283, still = { x: 0, z: 0, low: false, fast: false };
  if (c) for (let k = 0, w = 60 + rnd() * 180 | 0; k < w; k++) r.step({ x: Math.sin(a0) * 0.8, z: Math.cos(a0) * 0.8, low: false, fast: false }); for (let k = 0, w = 150 + rnd() * 200 | 0; k < w; k++) r.step(still);
  const turn = c < 1 ? 0 : (rnd() * 2 - 1) * Math.PI, dir = man.yaw + turn, i = { x: Math.sin(dir), z: Math.cos(dir), low: false, fast: true }, x0 = man.x, z0 = man.z; let t0 = 9, t95 = 9, d95 = 0; const goal = 0.95 * top * (ball ? 0.95 : 1);
  for (let k = 1; k <= 120 * 6; k++) { r.step(i); const v = Math.hypot(man.vx, man.vz), t = k * DT; if (man.gen && t0 === 9) t0 = t; if (k === 120) V[0].push(v); if (k === 180) V[1].push(v); if (k === 240) V[2].push(v); if (v >= goal && t95 === 9) { t95 = t; d95 = Math.hypot(man.x - x0, man.z - z0); } }
  T0.push(t0); T95.push(t95); D95.push(d95); const b = Math.min(3, Math.floor(Math.abs(turn) / (Math.PI / 4))); (byTurn[b] = byTurn[b] || []).push(t0);
}
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))].toFixed(2), s = a => `${q(a, 0)} ${q(a, .25)} ${q(a, .5)} ${q(a, .75)} ${q(a, .9)} ${q(a, 1)}`;
console.log(`${n} top ${top} ball ${+ball}, ${cases} starts [least, quarter, middle, three quarters, 9 in 10, most]\n  sprint begins s: ${s(T0)}   later than 1 s: ${T0.filter(t => t > 1).length}\n  speed at 1 s ${s(V[0])} | 1.5 s ${s(V[1])} | 2 s ${s(V[2])}\n  95% after s ${s(T95)}, m ${s(D95)}\n  begins, middle, by how far he must turn (0-45, 45-90, 90-135, 135-180): ${[0, 1, 2, 3].map(k => byTurn[k] ? q(byTurn[k], .5) + ' (' + byTurn[k].length + ')' : '-').join(', ')}`);

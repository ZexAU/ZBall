// sweep.js: node tools/motion-oneshot/sweep.js : the cuts again, called at ten moments of the stride, four angles to both sides, jog and sprint, three heights (480 cuts).
// A drill that looks right can be luck in the timing. Prints the worst of each angle, which foot took it, and how long the plant foot was on the floor beside the measured
// contact times (docs/research/movement-realism.md, section 2).
'use strict';
const Motion = require('./motion.js'), Body = require('./body.js'), { measure, max, med } = require('./check.js'), D2 = Math.PI / 180, DT = 1 / 120, WANT = { 45: '0.16 to 0.26', 90: '0.25 to 0.31', 135: '0.39 to 0.50', 180: '0.42 to 0.52' };
console.log('angle  cuts  slide max  skate med/max  reach max  own legs  outside foot  plant contact med (min..max), measured in people  biggest joint step cm');
let bad = 0;
for (const ang of [45, 90, 135, 180]) {
  const A = { n: 0, slide: 0, skate: [], reach: 0, own: 0, out: 0, con: [], jump: 0, worst: '' };
  for (const H of [1.75, 1.9, 2.15]) for (const sprint of [false, true]) for (const side of [1, -1]) for (let i = 0; i < 10; i++) {
    const t0 = 1.2 + i * 0.07, B = Body.make({ H, W: H * 1.06 }), run = { men: [B], t: 0, secs: t0 + 1.4, step(dt) { const a = this.t < t0 ? 0 : side * ang * D2; Body.step(B, { x: Math.sin(a), z: Math.cos(a), sprint }, dt); this.t += dt; } };
    let cut = null, foot = 0; const pose = (S, dt) => { const J = Motion.pose(S, dt); if (S.mem.cut && !foot) foot = S.mem.cut.s; if (S.plant && S.plant.phase === 'plant' && !cut) cut = run.t; return J; };
    const M = measure(run, pose), r = M.R[0], n = foot > 0 ? 'L' : 'R', st = r.stances.filter(s => s.n === n && s.t0 + s.dur > cut + 0.03).sort((a, b) => a.t0 - b.t0)[0];
    A.n++; A.slide = Math.max(A.slide, max(r.stances.map(s => s.slide))); A.skate.push(max(r.skate)); A.reach = Math.max(A.reach, r.reach / (Motion.dims(H, H * 1.06).leg / H)); A.own += r.own > 0; A.out += ang === 180 || foot === -side; if (st) A.con.push(st.dur);
    if (r.jump > A.jump) { A.jump = r.jump; A.worst = `${H} m ${sprint ? 'sprint' : 'jog'} ${side} at ${t0.toFixed(2)} ${r.jumpAt}`; } if (process.env.V && max(r.skate) > 5) console.log('  skate', max(r.skate).toFixed(1), H, sprint, side, t0.toFixed(2));
  }
  if (A.slide > 5 || med(A.skate) > 5 || A.reach > 1) bad++;
  console.log(`${ang}°`.padEnd(7) + String(A.n).padEnd(6) + `${A.slide.toFixed(2)}`.padEnd(11) + `${med(A.skate).toFixed(1)} / ${max(A.skate).toFixed(1)} (${A.skate.filter(x => x > 5).length} over 5)`.padEnd(28) + `${(A.reach * 100).toFixed(0)}% leg`.padEnd(10) + `${A.own}`.padEnd(6) + `${A.out}/${A.n}`.padEnd(10) + `${med(A.con).toFixed(2)} (${Math.min(...A.con).toFixed(2)}..${max(A.con).toFixed(2)}), ${WANT[ang]}`.padEnd(42) + `${A.jump.toFixed(0)} (${A.worst})`);
}
process.exitCode = bad ? 1 : 0;

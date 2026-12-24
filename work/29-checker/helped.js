// Which turns and stops have a helped ball: my reading (places) beside the ball's own note (info.steer, info.kick), over 40 moments a hand 0.025 s apart. node helped.js LETTER
const { by, F } = require('./men.js'), l = process.argv[2], go = { x: 1, z: 0, fast: true }, r = (v, n = 2) => v.toFixed(n);
for (const [n, b] of [['turn 90 one way', { x: 0, z: 1, fast: true }], ['turn 90 other way', { x: 0, z: -1, fast: true }], ['turn 180', { x: -1, z: 0, fast: true }], ['let go', { x: 0, z: 0 }]]) {
  let fl = 0, mine = 0, own = 0, tries = 0, bad = 0, most = 0, stray = 0, when = [];
  for (const hand of [1, -1]) for (let k = 0; k < 40; k++) { const T = 420 + k * 3, M = by(l), m = M.make({ x: 0, z: 0, yaw: Math.PI / 2, ball: true, hand }); let P = [], air = false, hm = false, ho = false, any = false; tries++;
    for (let i = 0; i < T + 288; i++) { M.step(m, i < 60 ? { x: 0, z: 0 } : i < T ? go : b, 1 / F); const q = m.ballOf; P.push([q.x, q.y, q.z, q.state]); if (P.length > 3) P.shift();
      if (q.state === 'air') { air = true; if (q.info.steer || q.info.kick) { ho = true; stray = Math.max(stray, q.info.stray || 0); } if (P.length === 3 && P.every(p => p[3] === 'air' && p[1] > 0.2)) { const d = [0, 1, 2].map(c => (P[2][c] - 2 * P[1][c] + P[0][c]) * F * F), e = Math.hypot(d[0], d[1] + 9.81, d[2]); if (e > 1) { hm = true; most = Math.max(most, e); } } }
      else if (air) { if (i > T) { fl++; if (hm) mine++; if (ho) own++; if (hm || ho) { any = true; when.push((i - T) / F); } } air = hm = ho = false; } }
    if (any) bad++; }
  console.log(`${l} ${n}: ${tries} tries, ${bad} with a helped ball; flights ${fl}, helped ${mine} by places, ${own} by the ball's own note; hardest ${r(most, 0)} m/s2, steered ${r(stray)} m at most; caught ${when.length ? r(Math.min(...when)) + ' to ' + r(Math.max(...when)) : '-'} s after the stick`);
}
